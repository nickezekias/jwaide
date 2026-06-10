<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import PrimeButton from 'primevue/button'
import PrimeTag from 'primevue/tag'
import { useIndex } from '@/app/features/ministry/presentation/composables/contacts/use-index'
import { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'

import NikkSelect from '@/components/forms/NikkSelect.vue'
import EditContactDrawer from '@/app/features/ministry/presentation/components/EditContactDrawer.vue'
import { MinistryMapper } from '../../../data/mappers/ministry-mapper'

const { t } = useI18n()

/**
 * Senior Architecture Note:
 * All fetching, sorting, and grouping logic is encapsulated in the composable.
 * This keeps the View 'dumb' and focused on the Flat UI layout.
 */
const {
  groupedContacts,
  sortOption,
  groupOption,
  sortOptions,
  groupOptions,
  isLoading,
  fetchContacts,
} = useIndex()

const isDrawerVisible = ref(false)
const selectedContact = ref<MinistryContact | null>(null)

/**
 * ➕ Create Mode: Reset the selection and open drawer
 */
const openCreateDrawer = () => {
  selectedContact.value = null
  isDrawerVisible.value = true
}

/**
 * 📝 Edit Mode: Pass the row data to the selection and open drawer
 */
const openEditDrawer = (contact: MinistryContact) => {
  selectedContact.value = MinistryMapper.toDomain(contact)
  isDrawerVisible.value = true
}

onMounted(async () => {
  await fetchContacts()
})
</script>

<template>
  <div class="index-view p-4 md:p-12 flex flex-col gap-6 animate-fade-in">
    <PrimeToolbar class="mb-6 surface-0 border-none p-0 bg-transparent">
      <template #start>
        <div class="flex flex-col gap-1">
          <h1 class="text-lg md:text-2xl font-bold leading-none">
            {{ t('features.ministry.contacts.index.title') }}
          </h1>
          <p class="text-sm">
            {{ t('features.ministry.contacts.index.subtitle') }}
          </p>
        </div>
      </template>

      <template #end>
        <div class="flex items-center gap-3">
          <NikkSelect
            v-model="groupOption"
            id="groupingSelect"
            :options="groupOptions"
            tLabel="labels.groupBy"
            optionLabel="label"
            optionValue="value"
            size="small"
            class="w-36!"
          />

          <NikkSelect
            v-model="sortOption"
            id="sortingSelect"
            :options="sortOptions"
            tLabel="labels.sortBy"
            optionLabel="label"
            optionValue="value"
            size="small"
            class="w-36!"
          >
          </NikkSelect>

          <PrimeButton
            @click="openCreateDrawer"
            size="small"
            icon="pi pi-plus"
            severity="primary"
          />
        </div>
      </template>
    </PrimeToolbar>

    <div v-if="isLoading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="i in 6"
        :key="i"
        class="h-40 border border-surface rounded-lg animate-pulse bg-surface-50"
      />
    </div>

    <main v-else-if="Object.keys(groupedContacts).length > 0" class="flex flex-col gap-8">
      <section
        v-for="(contacts, groupName) in groupedContacts"
        :key="groupName"
        class="flex flex-col gap-4"
      >
        <div class="flex items-center gap-4">
          <span
            class="text-xs font-black uppercase tracking-widest text-surface-400 whitespace-nowrap"
          >
            {{ groupName }}
          </span>
          <div class="h-px w-full bg-surface-200" />
          <PrimeTag :value="contacts.length" severity="secondary" variant="outline" />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <div
            v-for="contact in contacts"
            :key="contact.id"
            class="p-5 border border-surface rounded-lg flex flex-col justify-between hover:border-primary transition-colors cursor-pointer group"
          >
            <div>
              <div class="flex justify-between items-start mb-2">
                <h3
                  class="font-bold text-lg text-primary group-hover:text-primary transition-colors"
                >
                  {{ contact.name }}
                </h3>
                <PrimeTag
                  :value="t(`features.ministry.contacts.types.${contact.type}`)"
                  severity="info"
                />
              </div>

              <div class="flex items-center gap-2 text-secondary mb-1">
                <i class="pi pi-map-marker text-xs" />
                <span>{{ contact.address.quarter || 'NA' }}</span>
              </div>
              <!-- <div class="text-xs text-surface-400 italic">
                {{ contact.address.street }}
              </div> -->
            </div>

            <div
              class="mt-4 pt-4 border-t border-surface flex items-center justify-between text-xs text-surface-500 font-medium"
            >
              <span>{{ contact.phones[0]?.number ?? t('shared.placeholders.no_phone') }}</span>
              <div class="flex gap-2">
                <PrimeButton
                  @click="openEditDrawer(contact)"
                  icon="pi pi-pencil"
                  variant="text"
                  size="small"
                  severity="secondary"
                />
                <PrimeButton icon="pi pi-trash" variant="text" size="small" severity="danger" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <div
      v-else
      class="flex flex-col items-center justify-center py-20 border border-dashed border-surface rounded-2xl"
    >
      <i class="pi pi-users text-5xl text-surface-300 mb-4" />
      <h3 class="text-xl font-bold text-surface-900">
        {{ t('shared.notifications.no_data_title') }}
      </h3>
      <p class="text-surface-500">{{ t('shared.notifications.no_data_description') }}</p>
      <PrimeButton
        :label="t('shared.actions.create')"
        class="mt-6"
        outlined
        @click="fetchContacts"
      />
    </div>

    <EditContactDrawer v-model:visible="isDrawerVisible" :contact="selectedContact" />
  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
