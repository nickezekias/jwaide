import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePublisherStore } from '@/app/features/congregation/publishers/presentation/stores/publisher-store'
import { Publisher } from '@/app/features/congregation/domain/entities/publisher'
import { useToast } from 'primevue/usetoast'

export function useIndex() {
  const { t } = useI18n()
  const store = usePublisherStore()
  const toast = useToast()

  const isLoading = ref(false)

  const fetchPublishers = async () => {
    isLoading.value = true
    try {
      await store.fetchPublishers()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('PUBLISHERS-INDEX: Fetch all error', error)
      toast.add({
        severity: 'error',
        summary: t('common.errors.error'),
        detail: error.message || t('common.errors.something_went_wrong'),
        life: 5000,
      })
    } finally {
      isLoading.value = false
    }
  }

  const publishers = computed(() => {
    return [...store.publishers]
  })

  return {
    isLoading,
    publishers,
    fetchPublishers,
  }
}
