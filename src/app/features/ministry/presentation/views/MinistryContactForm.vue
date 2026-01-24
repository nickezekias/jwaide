<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import PrimeButton from 'primevue/button'
import PrimeCard from 'primevue/card'

// Absolute Imports - Following Senior Dev Standards
import NikkFormBuilder from '@/app/shared/presentation/components/form-builder/NikkFormBuilder.vue'
import { useMinistryForm } from '@/app/features/ministry/presentation/composables/use-ministry-form'

const { t } = useI18n()

/**
 * Senior Dev Note:
 * We pull everything from the composable. The view doesn't care
 * about the validation logic or the specific field keys.
 * This separation of concerns allows the form builder to be 100% generic.
 */
const { ministrySchema, initialValues, formSections, isLoading, handleSave } = useMinistryForm()

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const onSubmit = async (payload: any) => {
  // PrimeVue 4 Form passes the validated values in payload.values
  // The handleSave in our composable transforms these into a Domain Entity
  const result = await handleSave(payload.values)

  if (result.success) {
    /**
     * Senior Fix: Upon success, we typically emit an event so the parent
     * (e.g., a Sidebar or Dialog) can close, or we navigate back to the list.
     */
    console.log('Domain Operation Successful')
  }
}
</script>

<template>
  <div class="ministry-contact-form-view w-full max-w-5xl mx-auto p-4 animate-fade-in">
    <PrimeCard
      class="border-none shadow-2xl rounded-2xl overflow-hidden bg-white/80 backdrop-blur-md ring-1 ring-slate-200/50"
    >
      <template #title>
        <div class="flex flex-col gap-2 pb-6">
          <h2 class="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
            {{ t('ministry.form.title') }}
          </h2>
          <p class="text-slate-500 font-medium text-lg max-w-2xl">
            {{ t('ministry.form.description') }}
          </p>
        </div>
      </template>

      <template #content>
        <NikkFormBuilder
          id="ministry-contact-main-form"
          :initial-values="initialValues"
          :schema="ministrySchema"
          :sections="formSections"
          @submit="onSubmit"
        >
          <template #actions>
            <div class="flex items-center justify-end gap-4 mt-12 pt-8 border-t border-slate-100">
              <PrimeButton
                type="button"
                :label="t('common.actions.cancel')"
                severity="secondary"
                variant="text"
                class="font-semibold text-slate-600 hover:bg-slate-100 px-6"
                :disabled="isLoading"
              />

              <PrimeButton
                type="submit"
                :label="t('common.actions.save_contact')"
                icon="pi pi-check-circle"
                :loading="isLoading"
                class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-10 py-3.5 shadow-xl shadow-indigo-200 transition-all active:scale-[0.98] border-none"
              />
            </div>
          </template>
        </NikkFormBuilder>
      </template>
    </PrimeCard>
  </div>
</template>

<style scoped>
/* * Professional UI/UX: 
 * Using Tailwind for 99% of styling, but adding a subtle entry animation 
 * to give it that "Google-sleek" feel.
 */
.animate-fade-in {
  animation: fadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Enhancing PrimeVue Card internal layout without affecting global styles */
:deep(.p-card-body) {
  padding: 3rem;
}

:deep(.p-card-title) {
  margin-bottom: 0;
}
</style>
