import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useMinistryStore } from '@/app/features/ministry/presentation/stores/ministry-store'
import type { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'

export function useMinistryIndex() {
  const { t } = useI18n()
  const store = useMinistryStore()

  const isLoading = ref(false)
  const groupOption = ref<'address.quarter' | 'type'>('address.quarter')
  const sortOption = ref<'name' | 'address.quarter' | 'type'>('name')

  // --- Configuration ---

  const groupOptions = [
    { label: t('features.ministry.contacts.form.sections.location'), value: 'address.quarter' },
    { label: t('features.ministry.contacts.form.fields.type.label'), value: 'type' },
  ]

  const sortOptions = [
    { label: t('features.ministry.contacts.form.fields.name.label'), value: 'name' },
    { label: t('features.ministry.contacts.form.sections.location'), value: 'address.quarter' },
    { label: t('features.ministry.contacts.form.fields.type.label'), value: 'type' },
  ]

  // --- Logic ---

  const fetchContacts = async () => {
    isLoading.value = true
    try {
      await store.fetchContacts() // Triggers the Use Case -> Repository flow
      console.log('CONTACTS', store.contacts)
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Senior Transformation Logic:
   * 1. Sort the raw data from the store.
   * 2. Reduce the sorted array into a grouped object.
   */
  const groupedContacts = computed(() => {
    const contacts = [...store.contacts]

    // 1. Apply Sorting
    contacts.sort((a, b) => {
      const valA = _getNestedValue(a, sortOption.value)
      const valB = _getNestedValue(b, sortOption.value)
      return String(valA).localeCompare(String(valB))
    })

    // 2. Apply Grouping
    return contacts.reduce(
      (groups, contact) => {
        const rawKey = _getNestedValue(contact, groupOption.value)

        // Handle the visual label for the group header
        let groupLabel = rawKey || t('shared.placeholders.none')

        // If grouping by type, translate the group header
        if (groupOption.value === 'type') {
          groupLabel = t(`features.ministry.contacts.types.${rawKey}`)
        }

        if (!groups[groupLabel]) {
          groups[groupLabel] = []
        }
        // @ts-expect-error groups possibly undefined
        groups[groupLabel].push(contact)
        return groups
      },
      {} as Record<string, MinistryContact[]>,
    )
  })

  /**
   * Helper to resolve nested keys like 'address.quarter'
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function _getNestedValue(obj: any, path: string) {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj)
  }

  return {
    isLoading,
    groupOption,
    sortOption,
    groupOptions,
    sortOptions,
    groupedContacts,
    fetchContacts,
  }
}
