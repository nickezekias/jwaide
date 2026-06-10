<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import PrimeButton from 'primevue/button'

// Absolute Imports - Clean Architecture Presentation Layer
import NikkFormBuilder from '@/app/shared/presentation/components/form-builder/NikkFormBuilder.vue'
import { useForm } from '@/app/features/ministry/presentation/composables/contacts/use-form'
import type { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'

const props = defineProps<{
  contact?: MinistryContact | null
}>()

const { t } = useI18n()

const emit = defineEmits<{
  (e: 'saved'): void
  (e: 'cancel'): void
}>()

/**
 * Senior Architecture Note:
 * Composable manages business logic; component manages the flat UI layout.
 */
const { contactSchema, initialValues, formSections, isLoading, onSubmit } = useForm(
  () => props.contact,
)

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const onFormSubmit = async (payload: any) => {
  console.log('Loading State Start:', isLoading.value)
  const result = await onSubmit(payload.values)
  console.log('Loading State End:', isLoading.value)

  if (result.success) {
    emit('saved')
  }
}
</script>

<template>
  <div class="ministry-contact-form animate-fade-in">
    <NikkFormBuilder
      id="ministry-contact-main-form"
      :initial-values="initialValues"
      :schema="contactSchema"
      :sections="formSections"
      @submit="onFormSubmit"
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
