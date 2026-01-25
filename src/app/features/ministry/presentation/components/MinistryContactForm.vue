<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import PrimeButton from 'primevue/button'

// Absolute Imports - Clean Architecture Presentation Layer
import NikkFormBuilder from '@/app/shared/presentation/components/form-builder/NikkFormBuilder.vue'
import { useMinistryForm } from '@/app/features/ministry/presentation/composables/use-ministry-form'

const { t } = useI18n()

const emit = defineEmits<{
  (e: 'saved'): void
  (e: 'cancel'): void
}>()

/**
 * Senior Architecture Note:
 * Composable manages business logic; component manages the flat UI layout.
 */
const { ministrySchema, initialValues, formSections, isLoading, handleSave } = useMinistryForm()

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const onSubmit = async (payload: any) => {
  const result = await handleSave(payload.values)

  if (result.success) {
    emit('saved')
  }
}
</script>

<template>
  <div
    class="ministry-contact-form p-6 md:p-10 border border-surface rounded-xl bg-transparent animate-fade-in"
  >
    <header class="flex flex-col gap-2 mb-8">
      <h2 class="text-2xl font-bold text-surface-900 tracking-tight">
        {{ t('features.ministry.contacts.form.sections.identity') }}
      </h2>
      <p class="text-surface-500 text-base">
        {{ t('features.ministry.contacts.form.messages.save_success').split('.')[0] }}
      </p>
    </header>

    <NikkFormBuilder
      id="ministry-contact-main-form"
      :initial-values="initialValues"
      :schema="ministrySchema"
      :sections="formSections"
      @submit="onSubmit"
    >
      <template #actions>
        <div class="flex items-center justify-end gap-3 mt-10 pt-6 border-t border-surface">
          <PrimeButton
            type="button"
            :label="t('shared.actions.cancel')"
            severity="secondary"
            variant="outlined"
            class="px-6 border-surface text-surface-600 hover:bg-surface-100 transition-colors"
            :disabled="isLoading"
            @click="emit('cancel')"
          />

          <PrimeButton
            type="submit"
            :label="t('shared.actions.save')"
            icon="pi pi-check"
            :loading="isLoading"
            severity="primary"
            class="px-8 font-semibold transition-all active:scale-[0.98]"
          />
        </div>
      </template>
    </NikkFormBuilder>
  </div>
</template>

<style scoped>
/* Professional UI/UX: Keeping animations subtle and transform-based for performance */
.animate-fade-in {
  animation: slideUp 0.4s cubic-bezier(0, 0, 0.2, 1);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
