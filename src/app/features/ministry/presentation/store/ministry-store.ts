// src/app/features/ministry/presentation/store/ministry-store.ts

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// --- Type-Only Imports (Optimization) ---
import type { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'
import type { IMinistryFilters } from '@/app/features/ministry/domain/repositories/i-ministry-repository'

// --- Concrete Imports ---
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
  const contacts = ref<MinistryContact[]>([])
  const loading = ref<boolean>(false)
  const error = ref<string | null>(null)

  // --- Getters ---

  /**
   * Filters contacts that require immediate attention.
   * Leverages the Entity's internal business logic.
   */
  const urgentContacts = computed(() => contacts.value.filter((c) => c.isUrgent()))

  /**
   * Helper to find a specific contact in the local state.
   */
  const getContactById = (id: string) => computed(() => contacts.value.find((c) => c.id === id))

  // --- Actions ---

  /**
   * Loads contacts from Firestore via the GetAllContacts use case.
   */
  async function fetchContacts(filters?: IMinistryFilters): Promise<void> {
    loading.value = true
    error.value = null

    try {
      // Logic-less delegation: the Use Case handles sorting and filtering
      contacts.value = await getAllContactsUseCase.execute(filters)
    } catch (err: unknown) {
      error.value = getErrorMessage(err, 'errors.ministry.fetch_failed')
      console.error('[Ministry Store - fetchContacts]', err)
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
      await saveContactUseCase.execute(contact)

      // Refresh local state to ensure Domain consistency
      await fetchContacts()
    } catch (err: unknown) {
      error.value = getErrorMessage(err, 'errors.ministry.save_failed')
      console.error('[Ministry Store - saveContact]', err)
      throw err // Propagate for UI notification (PrimeToast)
    } finally {
      loading.value = false
    }
  }

  /**
   * Removes a contact and performs an optimistic UI update.
   */
  async function removeContact(id: string): Promise<void> {
    const originalContacts = [...contacts.value]

    try {
      // Optimistic Update: Assume success for a snappy UI
      contacts.value = contacts.value.filter((c) => c.id !== id)

      await deleteContactUseCase.execute(id)
    } catch (err: unknown) {
      // Rollback on failure
      contacts.value = originalContacts
      error.value = getErrorMessage(err, 'errors.ministry.delete_failed')
      console.error('[Ministry Store - removeContact]', err)
    }
  }

  return {
    // State
    contacts,
    loading,
    error,
    // Getters
    urgentContacts,
    getContactById,
    // Actions
    fetchContacts,
    saveContact,
    removeContact,
  }
})
