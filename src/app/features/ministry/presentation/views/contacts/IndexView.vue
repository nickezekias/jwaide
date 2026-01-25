<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import PrimeSelect from 'primevue/select'
import PrimeButton from 'primevue/button'
import PrimeCard from 'primevue/card'
import PrimeTag from 'primevue/tag'

// Absolute Imports - Clean Architecture Presentation Layer
import { useMinistryStore } from '@/app/features/ministry/presentation/stores/ministry-store'
import { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'

const { t } = useI18n()
const store = useMinistryStore()

// --- State for UX Controls ---
const sortBy = ref<'name' | 'quarter' | 'type'>('name')
const groupBy = ref<'none' | 'quarter' | 'type'>('none')

// --- Sorting & Grouping Options (Localized) ---
const sortOptions = [
  { label: t('features.ministry.contacts.list.sort.name'), value: 'name' },
  { label: t('features.ministry.contacts.list.sort.quarter'), value: 'quarter' },
  { label: t('features.ministry.contacts.list.sort.type'), value: 'type' },
]

const groupOptions = [
  { label: t('features.ministry.contacts.list.group.none'), value: 'none' },
  { label: t('features.ministry.contacts.list.group.quarter'), value: 'quarter' },
  { label: t('features.ministry.contacts.list.group.type'), value: 'type' },
]

// --- Computed Logic: The "Clean" Transformation ---
const processedContacts = computed(() => {
  const list = [...store.contacts]

  // 1. Handle Sorting
  list.sort((a, b) => {
    if (sortBy.value === 'name') return a.name.localeCompare(b.name)
    if (sortBy.value === 'quarter')
      return (a.address.quarter || '').localeCompare(b.address.quarter || '')
    if (sortBy.value === 'type') return a.type.localeCompare(b.type)
    return 0
  })

  // 2. Handle Grouping
  if (groupBy.value === 'none') return { all: list }

  return list.reduce(
    (groups, contact) => {
      const key =
        groupBy.value === 'quarter'
          ? contact.address.quarter || t('shared.placeholders.unknown')
          : t(`features.ministry.contacts.types.${contact.type}`)

      if (!groups[key]) groups[key] = []
      groups[key].push(contact)
      return groups
    },
    {} as Record<string, MinistryContact[]>,
  )
})

const getSeverity = (type: string) => {
  switch (type) {
    case 'bible_study':
      return 'success'
    case 'return_visit':
      return 'info'
    case 'do_not_visit':
      return 'danger'
    default:
      return 'secondary'
  }
}
</script>

<template>
  <div class="ministry-list-view p-6 max-w-7xl mx-auto animate-fade-in">
    <header class="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
      <div>
        <h1 class="text-4xl font-black text-slate-900 tracking-tight">
          {{ t('features.ministry.contacts.list.title') }}
        </h1>
        <p class="text-slate-500 font-medium">
          {{ t('features.ministry.contacts.list.subtitle') }}
        </p>
      </div>

      <div
        class="flex flex-wrap items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-100"
      >
        <PrimeSelect
          v-model="sortBy"
          :options="sortOptions"
          optionLabel="label"
          optionValue="value"
          class="w-48 border-none ring-0 shadow-none"
          :placeholder="t('shared.placeholders.sort')"
        />
        <div class="h-6 w-px bg-slate-200"></div>
        <PrimeSelect
          v-model="groupBy"
          :options="groupOptions"
          optionLabel="label"
          optionValue="value"
          class="w-48 border-none ring-0 shadow-none"
          :placeholder="t('shared.placeholders.group')"
        />
      </div>
    </header>

    <div v-for="(group, key) in processedContacts" :key="key" class="mb-12">
      <h3
        v-if="groupBy !== 'none'"
        class="text-sm font-bold uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-4"
      >
        {{ key }}
        <div class="h-px flex-1 bg-slate-100"></div>
      </h3>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <PrimeCard
          v-for="contact in group"
          :key="contact.id"
          class="group hover:shadow-2xl transition-all duration-300 border border-slate-100 rounded-2xl cursor-pointer"
        >
          <template #content>
            <div class="flex flex-col h-full">
              <div class="flex justify-between items-start mb-4">
                <PrimeTag
                  :value="t(`features.ministry.contacts.types.${contact.type}`)"
                  :severity="getSeverity(contact.type)"
                  class="text-[10px] uppercase font-bold"
                />
                <span class="text-xs font-mono text-slate-400">#{{ contact.id.slice(0, 4) }}</span>
              </div>

              <h4
                class="text-xl font-bold text-slate-800 group-hover:text-primary transition-colors mb-1"
              >
                {{ contact.name }}
              </h4>

              <div class="flex items-center gap-2 text-slate-500 text-sm mb-4">
                <i class="pi pi-map-marker text-xs"></i>
                <span>{{ contact.address.quarter }}, {{ contact.address.street }}</span>
              </div>

              <div class="mt-auto pt-4 border-t border-slate-50 flex justify-between items-center">
                <div class="flex -space-x-2">
                  <div
                    v-for="i in contact.priority"
                    :key="i"
                    class="w-2 h-2 rounded-full bg-amber-400 border border-white"
                  ></div>
                </div>
                <PrimeButton icon="pi pi-arrow-right" variant="text" rounded severity="secondary" />
              </div>
            </div>
          </template>
        </PrimeCard>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

:deep(.p-card-body) {
  padding: 1.5rem;
}
</style>
