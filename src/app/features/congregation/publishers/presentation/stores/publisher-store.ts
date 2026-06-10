import { defineStore } from 'pinia'
import { ref, shallowRef, computed, markRaw } from 'vue'

import { Publisher } from '@/app/features/congregation/domain/entities/publisher'
import type { IPublisherFilters } from '@/app/features/congregation/domain/repositories/i-publisher-repository'

import { getAllPublishersUseCase } from '@/app/features/congregation/publishers/publisher-factory'
import { getErrorMessage } from '@/app/shared/domain/errors/error-utils'

export const usePublisherStore = defineStore('publisher', () => {
  // --- State ---
  // Using shallowRef to preserve Class Identity and avoid Proxy overhead
  const publishers = shallowRef<Publisher[]>([])
  const loading = ref<boolean>(false)
  const error = ref<string | null>(null)

  async function fetchPublishers(filters?: IPublisherFilters): Promise<void> {
    loading.value = true
    error.value = null

    try {
      const results = await getAllPublishersUseCase.execute(filters)
      publishers.value = results.map((publisher) => markRaw(publisher))
    } catch (err: unknown) {
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    publishers,
    loading,
    error,
    fetchPublishers,
  }
})
