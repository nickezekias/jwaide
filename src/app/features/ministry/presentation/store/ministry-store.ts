import { defineStore } from 'pinia'
import { ref, shallowRef, computed } from 'vue'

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
      contacts.value = await getAllContactsUseCase.execute(filters)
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
      // Senior Fix: Ensure the Use Case returns a full 'MinistryContact' instance
      const savedEntity = await saveContactUseCase.execute(contact)

      const index = contacts.value.findIndex((c) => c.id === contact.id)
      const updatedContacts = [...contacts.value]

      if (index !== -1) {
        updatedContacts[index] = savedEntity
      } else {
        updatedContacts.push(savedEntity)
      }
      // This assignment triggers the Vue 3 reactivity system
      contacts.value = updatedContacts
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

    // Optimistic Update
    contacts.value = contacts.value.filter((c) => c.id !== id)

    try {
      await deleteContactUseCase.execute(id)
    } catch (err: unknown) {
      // Rollback on failure
      contacts.value = backup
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
