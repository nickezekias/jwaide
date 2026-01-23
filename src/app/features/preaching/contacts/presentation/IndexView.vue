<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import {
  collection,
  getDocs,
  QueryDocumentSnapshot,
  type DocumentData,
  Timestamp,
} from 'firebase/firestore'
import { db } from '@/core/firebase/config'
import NikkSelect from '@/components/forms/NikkSelect.vue'

// --- Interfaces ---
interface Visit {
  id: string // Explicit ID for the visit
  timestamp: Timestamp
  notes?: string
}

interface Visits {
  [key: string]: Visit
}

interface Contact {
  id: string
  address: string
  isStudy: boolean
  name: string
  notes: string
  visits: Visits
  quarter: string // New attribute for grouping
  latestVisitComputed?: Visit | null
}

// --- Reactive State ---
const contacts = ref<Contact[]>([])
const loading = ref<boolean>(true)
const error = ref<Error | null>(null)
const currentTime = ref(new Date()) // Reactive reference for the current time

let intervalId: number | undefined

const groupingKey = ref<string>('quarter')
const sortingKey = ref<string>('name')
const sortingOrder = ref<number>(1) // 1 for ascending, -1 for descending

// --- Dialog State for Contact Visits ---
const displayVisitsDialog = ref(false)
const selectedContact = ref<Contact | null>(null) // Contact for the detailed visits dialog

// --- Computed Properties for UI Controls ---
const groupingOptions = ref([
  { label: 'Quarter', value: 'quarter' },
  { label: 'Is Study', value: 'isStudy' },
  { label: 'Latest Visit Time Group', value: 'latestVisitGroup' },
])

const sortingOptions = ref([
  { label: 'Name', value: 'name' },
  { label: 'ID', value: 'id' },
  { label: 'Quarter', value: 'quarter' },
  { label: 'Is Study', value: 'isStudy' },
  { label: 'Address', value: 'address' }, // Added address to sorting options
  { label: 'Latest Visit Timestamp', value: 'latestVisitTimestamp' },
])

const visitsDialogHeader = computed(() => {
  return selectedContact.value
    ? `Visits for ${selectedContact.value.name || `Contact ${selectedContact.value.id}`}`
    : 'Contact Visits'
})

// --- Computed property for grouped and sorted contacts ---
const groupedAndSortedContactList = computed<Array<{ groupName: string; contacts: Contact[] }>>(
  () => {
    if (contacts.value.length === 0) return []

    const groupedObj: Record<string, Contact[]> = {}

    contacts.value.forEach((contact) => {
      let groupName: string

      if (groupingKey.value === 'quarter') {
        groupName = contact.quarter ?? 'Unassigned Quarter'
      } else if (groupingKey.value === 'isStudy') {
        groupName = contact.isStudy ? 'Study Contacts' : 'Non-Study Contacts'
      } else if (groupingKey.value === 'latestVisitGroup') {
        if (contact.latestVisitComputed) {
          groupName = getLatestVisitTimeGroup(
            contact.latestVisitComputed.timestamp,
            currentTime.value,
          )
        } else {
          groupName = 'No Visits'
        }
      } else {
        groupName = 'Ungrouped' // Fallback
      }

      if (!groupedObj[groupName]) {
        groupedObj[groupName] = []
      }
      //@ts-expect-error possibly undefined
      groupedObj[groupName].push(contact)
    })

    for (const groupName in groupedObj) {
      if (Object.prototype.hasOwnProperty.call(groupedObj, groupName)) {
        //@ts-expect-error possibly undefined

        groupedObj[groupName].sort((a, b) => {
          let valA: any
          let valB: any

          if (sortingKey.value === 'latestVisitTimestamp') {
            valA = a.latestVisitComputed?.timestamp?.toMillis() ?? 0
            valB = b.latestVisitComputed?.timestamp?.toMillis() ?? 0
          } else if (sortingKey.value === 'isStudy') {
            valA = a.isStudy ?? false
            valB = b.isStudy ?? false
          } else if (sortingKey.value === 'quarter') {
            valA = a.quarter ?? ''
            valB = b.quarter ?? ''
          } else if (sortingKey.value === 'address') {
            // Handle address sorting
            valA = a.address ?? ''
            valB = b.address ?? ''
          } else {
            valA = (a as any)[sortingKey.value] ?? ''
            valB = (b as any)[sortingKey.value] ?? ''
          }

          if (typeof valA === 'string' && typeof valB === 'string') {
            return valA.localeCompare(valB) * sortingOrder.value
          } else {
            if (valA < valB) return -1 * sortingOrder.value
            if (valA > valB) return 1 * sortingOrder.value
            return 0
          }
        })
      }
    }

    //@ts-expect-error data compatibility issues
    const finalGroupedArray: Array<{ groupName: string; contacts: Contact[] }> = Object.keys(
      groupedObj,
    ).map((groupName) => ({ groupName, contacts: groupedObj[groupName] }))

    if (groupingKey.value === 'latestVisitGroup') {
      const groupOrder = ['Today', 'Yesterday', 'Last 7 Days', 'Last 30 Days', 'Older', 'No Visits']
      finalGroupedArray.sort((a, b) => {
        const indexA = groupOrder.indexOf(a.groupName)
        const indexB = groupOrder.indexOf(b.groupName)
        if (indexA === -1) return 1
        if (indexB === -1) return -1
        return indexA - indexB
      })
    } else {
      finalGroupedArray.sort((a, b) => a.groupName.localeCompare(b.groupName))
    }

    return finalGroupedArray
  },
)

// Computed property to sort the selected contact's visits for the dialog
const sortedContactVisits = computed(() => {
  if (!selectedContact.value || !selectedContact.value.visits) {
    return []
  }
  const visitEntries = Object.entries(selectedContact.value.visits)
  return visitEntries
    .map(([, visit]) => visit) // Extract the Visit object directly
    .sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis()) // Descending (newest first)
})

// --- Methods ---
const toggleSortingOrder = () => {
  sortingOrder.value *= -1 // Flip between 1 and -1
}

// Utility to get broad time groups for grouping
const getLatestVisitTimeGroup = (
  firestoreTimestamp: Timestamp | undefined | null,
  now: Date,
): string => {
  if (!firestoreTimestamp) {
    return 'No Visits'
  }
  const timestampDate = new Date(firestoreTimestamp.toMillis())
  const diffMillis = now.getTime() - timestampDate.getTime()
  const absDiffMillis = Math.abs(diffMillis)
  const days = Math.round(absDiffMillis / (1000 * 60 * 60 * 24))

  if (isSameCalendarDay(now, timestampDate)) {
    return 'Today'
  }

  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (isSameCalendarDay(yesterday, timestampDate)) {
    return 'Yesterday'
  }

  if (days < 7) {
    return 'Last 7 Days'
  }
  if (days < 30) {
    return 'Last 30 Days'
  }
  return 'Older'
}

// --- Utility Functions ---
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

const getLatestVisit = (visits: Visits): Visit | null => {
  const visitEntries = Object.entries(visits)
  if (visitEntries.length === 0) {
    return null
  }
  visitEntries.sort(([, a], [, b]) => b.timestamp.toMillis() - a.timestamp.toMillis())
  //@ts-expect-error undefined possibly
  return visitEntries[0][1]
}

// --- Data Fetching ---
const fetchContacts = async () => {
  loading.value = true
  error.value = null
  try {
    const contactsCollectionRef = collection(db, 'contacts')
    const querySnapshot = await getDocs(contactsCollectionRef)

    contacts.value = querySnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => {
      const data = doc.data()
      const processedVisits: Visits = {}
      if (data.visits) {
        for (const visitKey in data.visits) {
          if (Object.prototype.hasOwnProperty.call(data.visits, visitKey)) {
            const currentVisit = data.visits[visitKey] as Omit<Visit, 'id'>
            processedVisits[visitKey] = {
              id: visitKey,
              ...currentVisit,
            }
          }
        }
      }

      const contact: Contact = {
        id: doc.id,
        name: data.name ?? undefined,
        quarter: data.quarter ?? undefined,
        isStudy: data.isStudy ?? undefined,
        address: data.address ?? undefined, // Assign address field
        visits: processedVisits,
        ...data,
      } as Contact
      contact.latestVisitComputed = getLatestVisit(contact.visits)
      return contact
    })
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (err: any) {
    error.value = err instanceof Error ? err : new Error(err.message || 'An unknown error occurred')
    console.error('Error fetching contacts:', err)
  } finally {
    loading.value = false
  }
}

// --- Dialog Logic for Contact Visits (Detail View) ---
const openContactVisitsDialog = (contact: Contact) => {
  selectedContact.value = contact
  displayVisitsDialog.value = true
}

// --- Lifecycle Hooks ---
onMounted(async () => {
  await fetchContacts()

  // Set up the interval to update currentTime every second (fixed)
  intervalId = setInterval(() => {
    currentTime.value = new Date()
  }, 1000) // Update every second
})

onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId)
  }
})
</script>

<template>
  <div class="p-4 md:p-12">
    <PrimeToolbar class="mb-6 surface-0 border-none p-0 bg-transparent">
      <template #start>
        <h2 class="text-lg md:text-2xl font-bold">Your Contacts</h2>
      </template>

      <template #end>
        <div class="flex gap-3 items-center">
          <NikkSelect
            v-model="groupingKey"
            id="groupingSelect"
            :options="groupingOptions"
            tLabel="labels.groupBy"
            optionLabel="label"
            optionValue="value"
            size="small"
          >
          </NikkSelect>

          <NikkSelect
            v-model="sortingKey"
            id="sortingSelect"
            :options="sortingOptions"
            tLabel="labels.sortBy"
            optionLabel="label"
            optionValue="value"
            size="small"
          >
          </NikkSelect>

          <PrimeButton
            :icon="sortingOrder === 1 ? 'pi pi-sort-alpha-down' : 'pi pi-sort-alpha-up'"
            @click="toggleSortingOrder()"
            aria-label="Toggle Sorting Order"
            severity="secondary"
            text
            rounded
          />
        </div>
      </template>
    </PrimeToolbar>

    <div v-if="loading" class="text-blue-500">Loading contacts...</div>
    <div v-else-if="error" class="text-red-500">Error: {{ error.message }}</div>
    <div v-else-if="contacts.length === 0" class="text-gray-500">No contacts found.</div>

    <div v-else>
      <!-- Iterate over grouped and sorted quarters -->
      <div v-for="group in groupedAndSortedContactList" :key="group.groupName" class="mb-8">
        <h3 class="text-xl font-bold mb-4 border-b-2 pb-2">{{ group.groupName }}</h3>

        <div class="contacts-grid py-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            v-for="contact in group.contacts"
            :key="contact.id"
            class="contact-card border border-1 px-4 py-2 rounded-md"
            @click="openContactVisitsDialog(contact)"
          >
            <div class="flex items-center gap-4">
              <i class="pi" :class="contact.isStudy ? 'pi-address-book' : 'pi-clock'"></i>

              <div class="flex-1">
                <h4 class="text-lg font-semibold text-primary cursor-pointer">
                  {{ contact.quarter }}, {{ contact.address }}, {{ contact.name }}
                </h4>
                <p
                  class="visit-notes bg-emphasis rounded border-surface-200 text-surface-600 p-1 mt-2 text-sm"
                >
                  {{ contact.notes || 'N/A' }}
                </p>

                <p class="text-xs text-gray-500 mt-2">
                  Latest visit:
                  <PrimeTag
                    v-if="getLatestVisit(contact.visits)"
                    icon="pi pi-clock"
                    severity="warn"
                    :value="
                      formatRelativeTime(getLatestVisit(contact.visits)!.timestamp, currentTime)
                    "
                  ></PrimeTag>
                  <PrimeTag v-else icon="pi pi-clock" severity="danger" value="Never"></PrimeTag>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Dialog to show all visits for a selected contact -->
    <PrimeDialog
      v-model:visible="displayVisitsDialog"
      modal
      :header="visitsDialogHeader"
      :style="{ width: '25rem' }"
    >
      <div v-if="selectedContact" class="dialog-content">
        <h4 class="text-lg font-medium mb-4">All Visits:</h4>
        <div v-if="sortedContactVisits.length === 0" class="text-gray-500">
          No visits recorded for this contact.
        </div>
        <ul v-else class="space-y-4">
          <li
            v-for="visit in sortedContactVisits"
            :key="visit.id"
            class="p-3 border rounded-md bg-gray-50"
          >
            <p><strong>Visit ID:</strong> {{ visit.id }}</p>
            <p>
              <strong>Timestamp:</strong> {{ formatDateTime(visit.timestamp) }}
              <span class="text-sm text-gray-600"
                >({{ formatRelativeTime(visit.timestamp, currentTime) }})</span
              >
            </p>
            <p v-if="visit.notes"><strong>Notes:</strong> {{ visit.notes }}</p>
            <p v-else class="text-gray-500 italic">No notes for this visit.</p>
          </li>
        </ul>
      </div>
      <template #footer>
        <PrimeButton
          label="Close"
          icon="pi pi-times"
          class="p-button-text"
          @click="displayVisitsDialog = false"
        />
      </template>
    </PrimeDialog>
  </div>
</template>
