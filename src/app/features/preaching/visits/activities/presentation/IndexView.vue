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

// Interface for a single activity within the activities object
interface Activity {
  id: string
  timestamp: Timestamp
  notes?: string // Example of another activity property
  // Add any other properties that an activity might have
}

// Interface for the 'activities' object, where keys are activity IDs and values are Activity objects
interface Activities {
  [activityId: string]: Activity
}

// Define the interface for a Visit document
interface Visit {
  id: string
  activities: Activities // Add other properties that exist in your 'visits' documents
  address: string
  isStudy: boolean
  name: string
  quarter: string
  // Example:
  // url: string;
  // userAgent: string;
}

const visits = ref<Visit[]>([])
const loading = ref<boolean>(true)
const error = ref<Error | null>(null)
const currentTime = ref(new Date()) // Reactive reference for the current time

let intervalId: number | undefined // To store the interval ID for cleanup

// Dialog State
const displayDialog = ref(false)
const selectedVisitToEdit = ref<Visit | null>(null)
const newActivityTimestamp = ref<Date | null>(null)
const editingActivityId = ref<string | null>(null)
const isSaving = ref(false)

const dialogHeader = computed(() => {
  return selectedVisitToEdit.value
    ? `Edit Activity Time for Visit: ${selectedVisitToEdit.value.id}`
    : 'Edit Activity Time'
})

/**
 * Helper to check if two Date objects are on the same calendar day (ignoring time).
 */
const isSameCalendarDay = (d1: Date, d2: Date): boolean => {
  return (
    d1.getDate() === d2.getDate() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getFullYear() === d2.getFullYear()
  )
}

/**
 * Formats a Firestore Timestamp into a human-readable relative time string.
 * Examples: "5 minutes ago", "3h 15' ago", "Yesterday", "in 2 days".
 * @param firestoreTimestamp The Firestore Timestamp object.
 * @param now The current Date object (reactive to trigger updates).
 * @returns A string representing the relative time.
 */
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

  // Case 1: Today
  if (isSameCalendarDay(now, timestampDate)) {
    if (absDiffMillis < 1000 * 60) {
      // Less than a minute
      return prefix + seconds + (seconds === 1 ? ' second' : ' seconds') + suffix
    } else if (absDiffMillis < 1000 * 60 * 60) {
      // Less than an hour
      return prefix + minutes + (minutes === 1 ? ' minute' : ' minutes') + suffix
    } else {
      // More than an hour, but still today. Show 'Xh Ym'
      const preciseHours = Math.floor(absDiffMillis / (1000 * 60 * 60))
      const preciseMinutes = Math.floor((absDiffMillis % (1000 * 60 * 60)) / (1000 * 60))
      return prefix + `${preciseHours}h ${preciseMinutes}'` + suffix
    }
  }

  // Case 2: Yesterday or Tomorrow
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

  // Case 3: Within the last 7 days
  if (days < 7) {
    return prefix + days + (days === 1 ? ' day' : ' days') + suffix
  }
  // Case 4: Within the last 30 days (approx. for weeks)
  else if (days < 30) {
    const weeks = Math.round(days / 7)
    return prefix + weeks + (weeks === 1 ? ' week' : ' weeks') + suffix
  }
  // Case 5: Within the last year (approx. for months)
  else if (days < 365) {
    const months = Math.round(days / 30)
    return prefix + months + (months === 1 ? ' month' : ' months') + suffix
  }
  // Case 6: More than a year ago
  else {
    const years = Math.round(days / 365)
    return prefix + years + (years === 1 ? ' year' : ' years') + suffix
  }
}

/**
 * Formats a Firestore Timestamp into 'dd/mm/yy hh:mm' format.
 * @param firestoreTimestamp The Firestore Timestamp object.
 * @returns A string representing the formatted date and time.
 */
const formatDateTime = (firestoreTimestamp: Timestamp): string => {
  const date = new Date(firestoreTimestamp.toMillis())

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0') // Month is 0-indexed
  const year = String(date.getFullYear()).slice(-2) // Get last two digits of the year

  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${day}/${month}/${year} ${hours}:${minutes}`
}

/**
 * Finds the latest activity from a given activities object.
 * @param activities The activities object from a visit document.
 * @returns The latest Activity object or null if no activities are present.
 */
const getLatestActivity = (activities: Activities): Activity | null => {
  const activityEntries = Object.entries(activities)

  if (activityEntries.length === 0) {
    return null
  }

  // Sort activities by timestamp in descending order to get the latest first
  activityEntries.sort(([, a], [, b]) => b.timestamp.toMillis() - a.timestamp.toMillis())

  // Return the Activity object of the latest entry
  // @ts-expect-errors possibly undefined actEntries
  return activityEntries[0][1]
}

// Function to fetch visits (can be reused)
const fetchVisits = async () => {
  loading.value = true
  error.value = null
  try {
    const visitsCollectionRef = collection(db, 'visits')
    const querySnapshot = await getDocs(visitsCollectionRef)

    const fetchedVisits = querySnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => {
      const data = doc.data() as Omit<Visit, 'id'>
      return {
        id: doc.id,
        ...data,
      } as Visit
    })

    // Sort visits by their latest activity's timestamp (ascending - oldest first)
    fetchedVisits.sort((a, b) => {
      const latestA = getLatestActivity(a.activities)
      const latestB = getLatestActivity(b.activities)

      // Place visits without activities at the end
      if (!latestA && !latestB) return 0
      if (!latestA) return 1
      if (!latestB) return -1

      // Compare timestamps of the latest activities in ascending order
      return latestA.timestamp.toMillis() - latestB.timestamp.toMillis()
    })

    visits.value = fetchedVisits
  } catch (err: any) {
    error.value = err instanceof Error ? err : new Error(err.message || 'An unknown error occurred')
    console.error('Error fetching visits:', err)
  } finally {
    loading.value = false
  }
}

// Dialog Functions
const openEditDialog = (visit: Visit) => {
  selectedVisitToEdit.value = visit
  const latestActivity = getLatestActivity(visit.activities)
  if (latestActivity) {
    // Set the DatePicker value to the current latest activity timestamp
    newActivityTimestamp.value = new Date(latestActivity.timestamp.toMillis())
    editingActivityId.value = latestActivity.id
  } else {
    // If no activities, default to current time
    newActivityTimestamp.value = new Date()
    editingActivityId.value = null
  }
  displayDialog.value = true
}

const cancelEdit = () => {
  displayDialog.value = false
  selectedVisitToEdit.value = null
  newActivityTimestamp.value = null
  editingActivityId.value = null
}

const saveActivityTime = async () => {
  if (!selectedVisitToEdit.value || !newActivityTimestamp.value || !editingActivityId.value) {
    console.error('No visit, new timestamp, or activity ID selected for saving.')
    return
  }

  isSaving.value = true
  try {
    const visitRef = doc(db, 'visits', selectedVisitToEdit.value.id)
    const updatePath = `activities.${editingActivityId.value}.timestamp`

    await updateDoc(visitRef, {
      [updatePath]: Timestamp.fromDate(newActivityTimestamp.value),
    })

    console.log(
      `Visit ${selectedVisitToEdit.value.id}, activity ${editingActivityId.value} updated successfully!`,
    )

    await fetchVisits()

    cancelEdit()
  } catch (err: any) {
    error.value =
      err instanceof Error ? err : new Error(err.message || 'An unknown error occurred during save')
    console.error('Error updating activity timestamp:', err)
  } finally {
    isSaving.value = false
  }
}

onMounted(async () => {
  try {
    const visitsCollectionRef = collection(db, 'visits')
    const querySnapshot = await getDocs(visitsCollectionRef)

    const fetchedVisits = querySnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => {
      const data = doc.data() as Omit<Visit, 'id'>
      return {
        id: doc.id,
        ...data,
      } as Visit
    })

    // Sort visits by their latest activity's timestamp (descending)
    fetchedVisits.sort((a, b) => {
      const latestA = getLatestActivity(a.activities)
      const latestB = getLatestActivity(b.activities)

      // Place visits without activities at the end
      if (!latestA && !latestB) return 0
      if (!latestA) return 1 // 'a' has no activities, push it back
      if (!latestB) return -1 // 'b' has no activities, push it back

      // Compare timestamps of the latest activities
      return latestA.timestamp.toMillis() - latestB.timestamp.toMillis()
    })

    visits.value = fetchedVisits

    // Set up the interval to update currentTime every second
    intervalId = setInterval(() => {
      currentTime.value = new Date()
    }, 1000 * 60) // Update every minute
  } catch (err: any) {
    error.value = err instanceof Error ? err : new Error(err.message || 'An unknown error occurred')
    console.error('Error fetching visits:', err)
  } finally {
    loading.value = false
  }
})

onUnmounted(() => {
  // Clear the interval when the component is unmounted to prevent memory leaks
  if (intervalId) {
    clearInterval(intervalId)
  }
})
</script>

<template>
  <div class="p-4 md:p-12">
    <h1 class="font-bold text-xl">Preaching</h1>

    <div class="py-4 grid grid-cols-1 gap-4">
      <!-- <div v-for="i in 4" :key="i" class="border border-1 px-4 py-2 rounded-md">
        <div class="flex items-center gap-4">
          <i class="pi pi-address-book"></i>
          <div class="flex-1">
            <h2 class="font-semibold text-lg">Visit {{ i }}</h2>
            <p class="text-sm text-gray-600">Date: 00:00</p>
          </div>
          <div class="flex items-center space-x-2">
            <PrimeButton icon="pi pi-pencil" class="p-button-sm" />
            <PrimeButton icon="pi pi-trash" class="p-button-sm p-button-danger" />
          </div>
        </div>
      </div> -->
      <div v-if="loading">Loading visits...</div>
      <div v-else-if="error">Error: {{ error.message }}</div>
      <div class="py-4 grid grid-cols-1 md:grid-cols-3 gap-4" v-else-if="visits.length">
        <div v-for="visit in visits" :key="visit.id" class="border border-1 px-4 py-2 rounded-md">
          <div class="flex items-center gap-4">
            <i class="pi" :class="visit.isStudy ? 'pi-address-book' : 'pi-clock'"></i>
            <div class="flex-1">
              <h2 class="font-semibold text-lg">
                {{ visit.quarter }}, {{ visit.address }}, {{ visit.name }}
              </h2>
              <div v-if="getLatestActivity(visit.activities)">
                <div class="activity-summary">
                  <div class="flex space-between gap-2 items-center">
                    <PrimeTag
                      icon="pi pi-clock"
                      severity="danger"
                      :value="
                        formatRelativeTime(
                          getLatestActivity(visit.activities)!.timestamp,
                          currentTime,
                        )
                      "
                    ></PrimeTag>
                    <span class="text-sm text-gray-600 ml-auto">
                      {{
                        getLatestActivity(visit.activities)?.timestamp
                          ? formatDateTime(getLatestActivity(visit.activities)!.timestamp)
                          : 'N/A'
                      }}
                    </span>
                  </div>
                  <div
                    class="activity-notes bg-emphasis rounded border-surface-200 text-surface-600 p-1 mt-2 text-sm"
                  >
                    {{ getLatestActivity(visit.activities)?.notes || 'N/A' }}
                  </div>
                </div>
              </div>
              <p v-else>No activities for this visit.</p>
            </div>

            <!-- VISIT ACTIONS -->
            <div class="flex items-center space-x-2">
              <PrimeButton
                @click="openEditDialog(visit)"
                text
                icon="pi pi-pencil"
                class="p-button-sm"
              />
              <PrimeButton text icon="pi pi-trash" class="p-button-sm p-button-danger" />
            </div>
          </div>
          <!-- Display other fields from your visit object -->
          <!-- <pre>{{ JSON.stringify(visit, null, 2) }}</pre> -->
        </div>
      </div>
      <div v-else>No visits found.</div>
    </div>

    <!-- Edit Activity Time Dialog -->
    <PrimeDialog
      v-model:visible="displayDialog"
      modal
      :header="dialogHeader"
      :style="{ width: '50vw' }"
      :breakpoints="{ '960px': '75vw', '641px': '100vw' }"
      class="p-fluid"
    >
      <div class="field mb-4">
        <label for="newTimestamp" class="block text-sm font-medium text-gray-700 mb-1"
          >New Latest Activity Date/Time:</label
        >
        <PrimeDatePicker
          id="newTimestamp"
          v-model="newActivityTimestamp"
          showTime
          hourFormat="24"
          :manualInput="false"
          dateFormat="dd/mm/yy"
          class="w-full"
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
          @click="saveActivityTime"
          :loading="isSaving"
        />
      </template>
    </PrimeDialog>
  </div>
</template>
