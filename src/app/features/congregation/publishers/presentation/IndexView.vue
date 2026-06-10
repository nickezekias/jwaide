<script setup lang="ts">
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useIndex } from '@/app/features/congregation/publishers/presentation/composables/use-index'
// import { Publisher } from '@/app/features/congregation/domain/entities/publisher'

import PrimeColumn from 'primevue/column'
import PrimeDataTable from 'primevue/datatable'

const { t } = useI18n()

const { isLoading, publishers: objList, fetchPublishers: fetchObjects } = useIndex()

onMounted(async () => {
  await fetchObjects()
})
</script>

<template>
  <div class="index-view p-4 md:p-12 flex flex-col gap-6 animate-fade-in">
    <PrimeToolbar class="mb-6 surface-0 border-none p-0 bg-transparent">
      <template #start>
        <div class="flex flex-col gap-1">
          <h1 class="text-lg md:text-2xl font-bold leading-none">
            {{ t('features.publishers.index.title') }}
          </h1>
          <p class="text-sm">
            {{ t('features.publishers.index.subtitle') }}
          </p>
        </div>
      </template>
    </PrimeToolbar>

    <div v-if="isLoading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="i in 6"
        :key="i"
        class="h-40 border border-surface rounded-lg animate-pulse bg-surface-50"
      ></div>
    </div>

    <main v-else-if="objList.length > 0" class="flex flex-col gap-8">
      <PrimeDataTable
        data-key="id"
        class="shadow-none rounded-lg text-sm border-none"
        :globalFilterFields="['lastName', 'firstName', 'fieldServiceGroup']"
        sortMode="multiple"
        table-style="min-width: 50rem"
        :value="objList"
      >
        <!-- <PrimeColumn selection-mode="multiple" header-style="width: 3rem" /> -->

        <!-- Name Column -->
        <PrimeColumn sortable field="name" :header="$t('labels.name')" class="max-w-[12rem]">
          <template #body="slotProps">
            <span class="block truncate" :title="slotProps.data.name">
              {{ slotProps.data.lastName + ' ' + slotProps.data.firstName }}
            </span>
          </template>
        </PrimeColumn>

        <PrimeColumn
          sortable
          field="birthDate"
          :header="$t('labels.birthDate')"
          class="max-w-[12rem]"
        />
        <PrimeColumn
          sortable
          field="baptismDate"
          :header="$t('labels.baptismDate')"
          class="max-w-[12rem]"
        />
        <PrimeColumn sortable field="gender" :header="$t('labels.gender')" class="max-w-[12rem]" />
        <PrimeColumn sortable field="hope" :header="$t('labels.hope')" class="max-w-[12rem]" />
      </PrimeDataTable>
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
        @click="fetchObjects"
      />
    </div>
  </div>
</template>
