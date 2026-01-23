<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  QueryDocumentSnapshot,
  type DocumentData,
  Timestamp,
} from 'firebase/firestore'
import { db } from '@/core/firebase/config'

import PrimeTag from 'primevue/tag'
import NikkDatePicker from '@/components/forms/NikkDatePicker.vue'
import NikkTextArea from '@/components/forms/NikkTextArea.vue'

// Interface for a single visit within the visits object (formerly Activity)
interface Visit {
  id: string
  timestamp: Timestamp
  notes?: string
}

// Interface for the 'visits' object, where keys are visit IDs and values are Visit objects
interface Visits {
  [visitId: string]: Visit
}

// Define the interface for a Contact document (formerly Visit)
interface Contact {
  id: string
  visits: Visits
  address: string
  isStudy: boolean
  name: string
  quarter: string
}

const contacts = ref<Contact[]>([])
const loading = ref<boolean>(true)
const error = ref<Error | null>(null)
const currentTime = ref(new Date())

let intervalId: number | undefined

// Dialog State
const displayDialog = ref(false)
const selectedContactToEdit = ref<Contact | null>(null)
const newVisitTimestamp = ref<Date | null>(null)
const editingVisitId = ref<string | null>(null)
const isSaving = ref(false)
const newVisitNotes = ref('')

const dialogHeader = computed(() => {
  return selectedContactToEdit.value
    ? `Edit Visit Time: ${selectedContactToEdit.value.name}`
    : 'Edit Visit Time'
})

const isSameCalendarDay = (d1: Date, d2: Date): boolean => {
  return (
    d1.getDate() === d2.getDate() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getFullYear() === d2.getFullYear()
  )
}

const formatRelativeTime = (firestoreTimestamp: Timestamp, now: Date): string => {
  const timestampDate = new Date(firestoreTimestamp.toMillis())

  const diffMillis = now.getTime() - timestampDate.getTime()
  const isPast = diffMillis > 0
  const absDiffMillis = Math.abs(diffMillis)

  const seconds = Math.round(absDiffMillis / 1000)
  const minutes = Math.round(seconds / 60)
  const hours = Math.round(minutes / 60)
  const days = Math.round(hours / 24)

  const prefix = isPast ? '' : 'in '
  const suffix = isPast ? ' ago' : ''

  if (isSameCalendarDay(now, timestampDate)) {
    if (absDiffMillis < 1000 * 60) {
      return prefix + seconds + (seconds === 1 ? ' second' : ' seconds') + suffix
    } else if (absDiffMillis < 1000 * 60 * 60) {
      return prefix + minutes + (minutes === 1 ? ' minute' : ' minutes') + suffix
    } else {
      const preciseHours = Math.floor(absDiffMillis / (1000 * 60 * 60))
      const preciseMinutes = Math.floor((absDiffMillis % (1000 * 60 * 60)) / (1000 * 60))
      return prefix + `${preciseHours}h ${preciseMinutes}'` + suffix
    }
  }

  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (isSameCalendarDay(yesterday, timestampDate) && isPast) {
    return 'Yesterday'
  }

  const tomorrow = new Date(now)
  tomorrow.setDate(now.getDate() + 1)
  if (isSameCalendarDay(tomorrow, timestampDate) && !isPast) {
    return 'Tomorrow'
  }

  if (days < 7) {
    return prefix + days + (days === 1 ? ' day' : ' days') + suffix
  } else if (days < 30) {
    const weeks = Math.round(days / 7)
    return prefix + weeks + (weeks === 1 ? ' week' : ' weeks') + suffix
  } else if (days < 365) {
    const months = Math.round(days / 30)
    return prefix + months + (months === 1 ? ' month' : ' months') + suffix
  } else {
    const years = Math.round(days / 365)
    return prefix + years + (years === 1 ? ' year' : ' years') + suffix
  }
}

const formatDateTime = (firestoreTimestamp: Timestamp): string => {
  const date = new Date(firestoreTimestamp.toMillis())

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = String(date.getFullYear()).slice(-2)

  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${day}/${month}/${year} ${hours}:${minutes}`
}

/**
 * Finds the latest visit from a given visits object (formerly activities).
 */
const getLatestVisit = (visitsObj: Visits): Visit | null => {
  const visitEntries = Object.entries(visitsObj)

  if (visitEntries.length === 0) {
    return null
  }

  visitEntries.sort(([, a], [, b]) => b.timestamp.toMillis() - a.timestamp.toMillis())

  // @ts-expect-errors possibly undefined
  return visitEntries[0][1]
}

const fetchContacts = async () => {
  loading.value = true
  error.value = null
  try {
    const contactsCollectionRef = collection(db, 'contacts')
    const querySnapshot = await getDocs(contactsCollectionRef)

    const fetchedContacts = querySnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => {
      const data = doc.data() as Omit<Contact, 'id'>
      return {
        id: doc.id,
        ...data,
      } as Contact
    })

    fetchedContacts.sort((a, b) => {
      const latestA = getLatestVisit(a.visits)
      const latestB = getLatestVisit(b.visits)

      if (!latestA && !latestB) return 0
      if (!latestA) return 1
      if (!latestB) return -1

      return latestA.timestamp.toMillis() - latestB.timestamp.toMillis()
    })

    contacts.value = fetchedContacts
  } catch (err: any) {
    error.value = err instanceof Error ? err : new Error(err.message || 'An unknown error occurred')
    console.error('Error fetching contacts:', err)
  } finally {
    loading.value = false
  }
}

// Dialog functions
const openEditDialog = (contact: Contact) => {
  selectedContactToEdit.value = contact
  const latestVisit = getLatestVisit(contact.visits)
  newVisitNotes.value = latestVisit?.notes || ''
  if (latestVisit) {
    newVisitTimestamp.value = new Date(latestVisit.timestamp.toMillis())
    editingVisitId.value = latestVisit.id
    console.log('Editing visit ID:', latestVisit)
  } else {
    newVisitTimestamp.value = new Date()
    editingVisitId.value = null
  }
  displayDialog.value = true
}

const cancelEdit = () => {
  displayDialog.value = false
  selectedContactToEdit.value = null
  newVisitTimestamp.value = null
  editingVisitId.value = null
}

const saveVisit = async () => {
  console.log(newVisitTimestamp.value, editingVisitId.value)
  if (!selectedContactToEdit.value || !newVisitTimestamp.value || !editingVisitId.value) {
    console.error('No contact, new timestamp, or visit ID selected for saving.')
    return
  }

  isSaving.value = true
  try {
    const contactRef = doc(db, 'contacts', selectedContactToEdit.value.id)
    const updatePathTimestamp = `visits.${editingVisitId.value}.timestamp`
    const updatePathNotes = `visits.${editingVisitId.value}.notes`

    const updateData: { [key: string]: any } = {
      [updatePathTimestamp]: Timestamp.fromDate(newVisitTimestamp.value),
    }

    // Only update notes if it's not null or undefined
    if (newVisitNotes.value !== null && newVisitNotes.value !== undefined) {
      updateData[updatePathNotes] = newVisitNotes.value
    } else {
      // If notes are explicitly cleared, set to null in Firestore or delete the field
      // Setting to null is generally safer if the field always exists but might be empty
      updateData[updatePathNotes] = null
    }

    await updateDoc(contactRef, updateData)

    console.log(
      `Visit ${editingVisitId.value} for Contact ${selectedContactToEdit.value.id} updated successfully!`,
    )

    // Re-fetch all contacts to update UI and sorting
    await fetchContacts()

    cancelEdit()
  } catch (err: any) {
    error.value =
      err instanceof Error ? err : new Error(err.message || 'An unknown error occurred during save')
    console.error('Error updating visit:', err)
  } finally {
    isSaving.value = false
  }
}

onMounted(async () => {
  try {
    const contactsCollectionRef = collection(db, 'contacts')
    const querySnapshot = await getDocs(contactsCollectionRef)

    const fetchedContacts = querySnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => {
      const data = doc.data() as Omit<Contact, 'id'>
      return {
        id: doc.id,
        ...data,
      } as Contact
    })

    fetchedContacts.sort((a, b) => {
      const latestA = getLatestVisit(a.visits)
      const latestB = getLatestVisit(b.visits)

      if (!latestA && !latestB) return 0
      if (!latestA) return 1
      if (!latestB) return -1

      return latestA.timestamp.toMillis() - latestB.timestamp.toMillis()
    })

    contacts.value = fetchedContacts

    intervalId = setInterval(() => {
      currentTime.value = new Date()
    }, 1000 * 60)
  } catch (err: any) {
    error.value = err instanceof Error ? err : new Error(err.message || 'An unknown error occurred')
    console.error('Error fetching contacts:', err)
  } finally {
    loading.value = false
  }
})

onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId)
  }
})
</script>

<template>
  <div class="p-4 md:p-12">
    <h1 class="font-bold text-xl">Preaching</h1>

    <div class="py-4 grid grid-cols-1 gap-4">
      <div v-if="loading">Loading contacts...</div>
      <div v-else-if="error">Error: {{ error.message }}</div>
      <div class="py-4 grid grid-cols-1 md:grid-cols-3 gap-4" v-else-if="contacts.length">
        <div
          v-for="contact in contacts"
          :key="contact.id"
          class="border border-1 px-4 py-2 rounded-md"
        >
          <div class="flex items-center gap-4">
            <i class="pi" :class="contact.isStudy ? 'pi-address-book' : 'pi-clock'"></i>
            <div class="flex-1">
              <h2 class="font-semibold text-lg">
                {{ contact.quarter }}, {{ contact.address }}, {{ contact.name }}
              </h2>
              <div v-if="getLatestVisit(contact.visits)">
                <div class="activity-summary">
                  <div class="flex space-between gap-2 items-center">
                    <PrimeTag
                      icon="pi pi-clock"
                      severity="danger"
                      :value="
                        formatRelativeTime(getLatestVisit(contact.visits)!.timestamp, currentTime)
                      "
                    ></PrimeTag>
                    <span class="text-sm text-gray-600 ml-auto">
                      {{
                        getLatestVisit(contact.visits)?.timestamp
                          ? formatDateTime(getLatestVisit(contact.visits)!.timestamp)
                          : 'N/A'
                      }}
                    </span>
                  </div>
                  <div
                    class="activity-notes bg-emphasis rounded border-surface-200 text-surface-600 p-1 mt-2 text-sm"
                  >
                    {{ getLatestVisit(contact.visits)?.notes || 'N/A' }}
                  </div>
                </div>
              </div>
              <p v-else>No visits for this contact.</p>
            </div>

            <!-- CONTACT ACTIONS -->
            <div class="flex items-center space-x-2">
              <PrimeButton
                @click="openEditDialog(contact)"
                text
                icon="pi pi-pencil"
                class="p-button-sm"
              />
              <PrimeButton text icon="pi pi-trash" class="p-button-sm p-button-danger" />
            </div>
          </div>
        </div>
      </div>
      <div v-else>No contacts found.</div>
    </div>

    <!-- Edit Visit Time Dialog -->
    <PrimeDialog
      v-model:visible="displayDialog"
      modal
      :header="dialogHeader"
      :style="{ width: '25rem' }"
    >
      <div class="field mb-4">
        <!-- <label for="newTimestamp" class="block text-sm font-medium text-gray-700 mb-1"
          >New Date/Time:</label
        > -->
        <NikkDatePicker
          id="newTimestamp"
          :isError="false"
          errorHelpLabel=""
          selectionMode="single"
          label="New Visit Time"
          v-model="newVisitTimestamp"
          showTime
          hourFormat="24"
          :manualInput="false"
          dateFormat="dd/mm/yy"
          class="w-full mt-4"
        />

        <NikkTextArea
          class="mt-4"
          id="visitNotes"
          errorHelpLabel=""
          :showTime="true"
          hourFormat="24"
          label="Visit Notes"
          :isError="false"
          v-model="newVisitNotes"
        />
      </div>

      <template #footer>
        <PrimeButton
          label="Cancel"
          icon="pi pi-times"
          class="p-button-text p-button-secondary"
          @click="cancelEdit"
        />
        <PrimeButton
          label="Save"
          icon="pi pi-check"
          class="p-button-primary"
          @click="saveVisit"
          :loading="isSaving"
        />
      </template>
    </PrimeDialog>
  </div>
</template>
