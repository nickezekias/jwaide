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
 */
const { ministrySchema, initialValues, formSections, isLoading, handleSave } = useMinistryForm()

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const onSubmit = async (payload: any) => {
  // PrimeVue 4 Form passes the validated values in payload.values
  const result = await handleSave(payload.values)

  if (result.success) {
    // Logic for successful save (e.g., emit event or redirect)
    console.log('Domain Operation Successful')
  }
}
</script>

<template>
  <div class="ministry-contact-form-view w-full max-w-5xl mx-auto p-4 animate-fade-in">
    <PrimeCard
      class="border-none shadow-2xl rounded-2xl overflow-hidden bg-white/80 backdrop-blur-md"
    >
      <template #title>
        <div class="flex flex-col gap-1 pb-4">
          <h2 class="text-3xl font-extrabold text-slate-900 tracking-tight">
            {{ t('ministry.form.title') }}
          </h2>
          <p class="text-slate-500 font-medium">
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
            <div class="flex items-center justify-end gap-4 mt-10 pt-6 border-t border-slate-100">
              <PrimeButton
                type="button"
                :label="t('common.actions.cancel')"
                severity="secondary"
                variant="outlined"
                class="border-slate-200 text-slate-700 hover:bg-slate-50"
                :disabled="isLoading"
              />
              <PrimeButton
                type="submit"
                :label="t('common.actions.save_contact')"
                icon="pi pi-save"
                :loading="isLoading"
                class="bg-primary hover:bg-primary-emphasis px-10 py-3 shadow-lg shadow-primary/20 transition-all active:scale-95"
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
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

:deep(.p-card-body) {
  padding: 2.5rem;
}
</style>
