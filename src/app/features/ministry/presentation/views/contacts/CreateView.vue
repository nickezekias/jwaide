<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PrimeButton from 'primevue/button'

// Absolute Imports - Clean Architecture Presentation Layer
import MinistryContactForm from '@/app/features/ministry/presentation/components/MinistryContactForm.vue'

const { t } = useI18n()
const router = useRouter()

/**
 * Senior Architecture Note:
 * The View handles high-level navigation.
 * The success/error states of the domain operation are handled
 * within the MinistryContactForm via the useMinistryForm composable.
 */
const goBack = () => {
  router.push({ name: 'ministry-contacts-index' })
}

const onSaved = () => {
  // Logic after successful domain creation (e.g., redirect to list)
  goBack()
}
</script>

<template>
  <div class="create-view p-6 flex flex-col gap-6 animate-fade-in">
    <header
      class="flex items-center justify-between p-4 border rounded-lg border-surface bg-transparent"
    >
      <div class="flex items-center gap-4">
        <PrimeButton
          icon="pi pi-arrow-left"
          variant="text"
          severity="secondary"
          @click="goBack"
          class="hover:bg-surface-100"
        />
        <div class="flex flex-col">
          <h1 class="text-xl font-bold text-surface-900 leading-tight">
            {{ t('shared.actions.create') }}
          </h1>
          <span class="text-xs font-medium text-surface-500 uppercase tracking-wider">
            {{ t('features.ministry.contacts.form.sections.identity') }}
          </span>
        </div>
      </div>
    </header>

    <main class="w-full max-w-4xl mx-auto border rounded-xl border-surface p-2">
      <MinistryContactForm @saved="onSaved" />
    </main>
  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateX(-10px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
</style>
