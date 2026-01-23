<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import {
  collection,
  getDocs,
  QueryDocumentSnapshot,
  type DocumentData,
  Timestamp,
} from 'firebase/firestore'
import { db } from '@/core/firebase/config'

// --- Interfaces ---
interface Visit {
  timestamp: Timestamp
  notes?: string // Renamed from 'detail'
}

interface Visits {
  [visitId: string]: Visit
}

interface Contact {
  id: string
  name?: string // Assuming contacts might have a name field
  visits: Visits
  someOtherContactProperty?: string
}

// --- Reactive State ---
const contacts = ref<Contact[]>([])
const loading = ref<boolean>(true)
const error = ref<Error | null>(null)
const currentTime = ref(new Date()) // Reactive reference for the current time

let intervalId: number | undefined

// --- Dialog State for Contact Visits ---
const displayVisitsDialog = ref(false)
const selectedContact = ref<Contact | null>(null)

const visitsDialogHeader = computed(() => {
  return selectedContact.value
    ? `Visits for ${selectedContact.value.name || `Contact ${selectedContact.value.id}`}`
    : 'Contact Visits'
})

// Computed property to sort the contacts for display
const sortedContacts = computed(() => {
  return [...contacts.value].sort((a, b) => {
    const latestA = getLatestVisit(a.visits)
    const latestB = getLatestVisit(b.visits)

    // Place contacts without visits at the end
    if (!latestA && !latestB) return 0
    if (!latestA) return 1
    if (!latestB) return -1

    // Sort by latest visit timestamp, descending (newest first for contacts list)
    return latestB.visit.timestamp.toMillis() - latestA.visit.timestamp.toMillis()
  })
})

// Computed property to sort the selected contact's visits for the dialog
const sortedContactVisits = computed(() => {
  if (!selectedContact.value || !selectedContact.value.visits) {
    return []
  }
  const visitEntries = Object.entries(selectedContact.value.visits)
  return visitEntries
    .map(([visitId, visit]) => ({ visitId, visit }))
    .sort((a, b) => b.visit.timestamp.toMillis() - a.visit.timestamp.toMillis()) // Descending (newest first)
})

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

const getLatestVisit = (visits: Visits): { visitId: string; visit: Visit } | null => {
  const visitEntries = Object.entries(visits)
  if (visitEntries.length === 0) {
    return null
  }
  visitEntries.sort(([, a], [, b]) => b.timestamp.toMillis() - a.timestamp.toMillis())
  return {
    //@ts-expect-error undefined
    visitId: visitEntries[0][0],
    //@ts-expect-error undefined
    visit: visitEntries[0][1],
  }
}

// --- Data Fetching ---
const fetchContacts = async () => {
  loading.value = true
  error.value = null
  try {
    const contactsCollectionRef = collection(db, 'contacts')
    const querySnapshot = await getDocs(contactsCollectionRef)

    contacts.value = querySnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => {
      const data = doc.data() as Omit<Contact, 'id'>
      return {
        id: doc.id,
        ...data,
      } as Contact
    })
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (err: any) {
    error.value = err instanceof Error ? err : new Error(err.message || 'An unknown error occurred')
    console.error('Error fetching contacts:', err)
  } finally {
    loading.value = false
  }
}

// --- Interval Management (for relative time updates) ---
const hasTodayVisitsInAnyContact = computed(() => {
  const now = currentTime.value
  return contacts.value.some((contact) => {
    const latest = getLatestVisit(contact.visits)
    return latest && isSameCalendarDay(now, new Date(latest.visit.timestamp.toMillis()))
  })
})

const intervalDuration = computed(() => {
  return hasTodayVisitsInAnyContact.value ? 1000 : 1000 * 60 * 60 // 1 second vs 1 hour
})

watch(
  intervalDuration,
  (newDuration) => {
    if (intervalId) {
      clearInterval(intervalId)
    }
    intervalId = setInterval(() => {
      currentTime.value = new Date()
    }, newDuration)
  },
  { immediate: true },
)

// --- Dialog Logic ---
const openContactVisitsDialog = (contact: Contact) => {
  selectedContact.value = contact
  displayVisitsDialog.value = true
}

// --- Lifecycle Hooks ---
onMounted(async () => {
  await fetchContacts()
})

onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId)
  }
})
</script>

<template>
  <div class="p-4 md:p-12">
    <h2 class="text-2xl font-bold mb-6">My Contacts</h2>
    <div v-if="loading" class="text-blue-500">Loading contacts...</div>
    <div v-else-if="error" class="text-red-500">Error: {{ error.message }}</div>
    <div v-else-if="contacts.length === 0" class="text-gray-500">No contacts found.</div>

    <div v-else class="contacts-grid py-4 grid grid-cols-1 gap-4">
      <div
        v-for="contact in sortedContacts"
        :key="contact.id"
        class="contact-card bg-white p-5 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 cursor-pointer"
        @click="openContactVisitsDialog(contact)"
      >
        <h3 class="text-xl font-semibold text-gray-800 mb-2">
          {{ contact.name || `Contact ${contact.id}` }}
        </h3>

        <p class="text-xs text-gray-500 mt-2">
          Latest visit:
          <span v-if="getLatestVisit(contact.visits)">
            {{ formatRelativeTime(getLatestVisit(contact.visits)!.visit.timestamp, currentTime) }}
          </span>
          <span v-else>Never</span>
        </p>
      </div>
    </div>

    <!-- Dialog to show all visits for a selected contact -->
    <PrimeDialog
      v-model:visible="displayVisitsDialog"
      modal
      :header="visitsDialogHeader"
      :style="{ width: '60vw' }"
      :breakpoints="{ '960px': '80vw', '641px': '100vw' }"
      class="p-fluid"
    >
      <div v-if="selectedContact" class="dialog-content">
        <h4 class="text-lg font-medium mb-4">All Visits:</h4>
        <div v-if="sortedContactVisits.length === 0" class="text-gray-500">
          No visits recorded for this contact.
        </div>
        <ul v-else class="space-y-4">
          <li
            v-for="visit in sortedContactVisits"
            :key="visit.visitId"
            class="p-3 border rounded-md bg-gray-50"
          >
            <p>
              <strong>Timestamp:</strong> {{ formatDateTime(visit.visit.timestamp) }}
              <span class="text-sm text-gray-600"
                >({{ formatRelativeTime(visit.visit.timestamp, currentTime) }})</span
              >
            </p>
            <p v-if="visit.visit.notes"><strong>Notes:</strong> {{ visit.visit.notes }}</p>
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
