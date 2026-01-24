import { defineStore } from 'pinia'
import { ref, shallowRef, computed, markRaw } from 'vue'

import type { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'
import type { IMinistryFilters } from '@/app/features/ministry/domain/repositories/i-ministry-repository'
import { getErrorMessage } from '@/app/shared/domain/errors/error-utils'

import {
  getAllContactsUseCase,
  saveContactUseCase,
  deleteContactUseCase,
} from '@/app/features/ministry/ministry-factory'

/**
 * Ministry Store
 * * Orchestrates the reactive state for the Ministry feature.
 * It delegates all business logic to Use Cases, acting as a clean
 * state container for the PrimeVue presentation layer.
 */
export const useMinistryStore = defineStore('ministry', () => {
  // --- State ---
  // Using shallowRef to preserve Class Identity and avoid Proxy overhead
  const contacts = shallowRef<MinistryContact[]>([])
  const loading = ref<boolean>(false)
  const error = ref<string | null>(null)

  // --- Getters ---
  const urgentContacts = computed(() => contacts.value.filter((c) => c.isUrgent()))

  /**
   * Helper to find a specific contact in the local state.
   */
  const getContactById = (id: string): MinistryContact | undefined =>
    contacts.value.find((c) => c.id === id)

  // --- Actions ---

  async function fetchContacts(filters?: IMinistryFilters): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const results = await getAllContactsUseCase.execute(filters)
      // markRaw ensures the Class Instance stays "Pure"
      contacts.value = results.map((contact) => markRaw(contact))
    } catch (err: unknown) {
      error.value = getErrorMessage(err, 'shared.notifications.unexpected_error')
    } finally {
      loading.value = false
    }
  }

  /**
   * Orchestrates the persistence of a contact.
   * Throws errors back to the component for PrimeToast integration.
   */
  async function saveContact(contact: MinistryContact): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const savedEntity = await saveContactUseCase.execute(contact)

      /**
       * SENIOR FIX: Triggering Reactivity.
       * We MUST create a new array reference to trigger the shallowRef.
       */
      const updatedList = [...contacts.value]
      const index = updatedList.findIndex((c) => c.id === contact.id)
      const entryToStore = markRaw(savedEntity)

      if (index !== -1) {
        updatedList[index] = entryToStore
      } else {
        updatedList.push(entryToStore)
      }

      // Explicit re-assignment triggers the UI update
      contacts.value = updatedList
    } catch (err: unknown) {
      error.value = getErrorMessage(err, 'shared.notifications.unexpected_error')
      throw err // Propagate for Toast in the Composable
    } finally {
      loading.value = false
    }
  }

  async function removeContact(id: string): Promise<void> {
    const backup = [...contacts.value]
    error.value = null

    // Optimistic Update (Reference change triggers reactivity automatically)
    contacts.value = contacts.value.filter((c) => c.id !== id)

    try {
      await deleteContactUseCase.execute(id)
    } catch (err: unknown) {
      contacts.value = backup // Rollback
      error.value = getErrorMessage(err, 'shared.notifications.unexpected_error')
      throw err
    }
  }

  return {
    contacts,
    loading,
    error,
    urgentContacts,
    getContactById,
    fetchContacts,
    saveContact,
    removeContact,
  }
})
