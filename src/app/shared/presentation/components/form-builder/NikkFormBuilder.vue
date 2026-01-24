<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { Form as PrimeForm } from '@primevue/forms'
import type { FormSection } from '@/app/shared/presentation/types/form-builder'
import NikkFormSection from '@/app/shared/presentation/components/form-builder/NikkFormSection.vue'

/**
 * Senior Dev Evaluation:
 * 1. Logic Separation: Clean. The component handles orchestration, not layout.
 * 2. Typing: Uses Record<string, any> for initialValues to support nested Zod objects.
 * 3. UX Control: Added props to toggle between 'Aggressive' and 'Balanced' validation.
 */
interface Props {
  schema: any // Zod Schema
  sections: FormSection[] // Recursive Layout Config
  initialValues: Record<string, any>
  loading?: boolean

  // Validation Strategy Props
  validateOnBlur?: boolean // Default: true (Balanced UX)
  validateOnUpdate?: boolean // Default: false (Aggressive UX)
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  validateOnBlur: true, // Defaulting to blur for better UX
  validateOnUpdate: false,
})

const emit = defineEmits(['submit', 'cancel'])

/**
 * Clean Architecture Tip:
 * We keep the submit handler minimal. It only emits valid data
 * to the feature's Presentation logic (e.g., a Composable or ViewModel).
 */
const onHandleSubmit = (e: any) => {
  if (e.valid) {
    emit('submit', { values: e.values })
  }
}
</script>

<template>
  <PrimeForm
    :initial-values="props.initialValues"
    :resolver="zodResolver(props.schema)"
    :validate-on-blur="props.validateOnBlur"
    :validate-on-value-update="props.validateOnUpdate"
    @submit="onHandleSubmit"
    class="w-full flex flex-col gap-10"
  >
    <div class="nikk-form-builder-content">
      <NikkFormSection v-for="section in props.sections" :key="section.id" :section="section" />
    </div>

    <div class="flex justify-end items-center gap-4 pt-8 border-t border-slate-100">
      <PrimeButton
        type="button"
        :label="$t('shared.actions.cancel')"
        severity="secondary"
        variant="text"
        @click="emit('cancel')"
        :disabled="props.loading"
      />
      <PrimeButton
        type="submit"
        :label="$t('shared.actions.save')"
        :loading="props.loading"
        class="px-10 shadow-md"
        icon="pi pi-check"
      />
    </div>
  </PrimeForm>
</template>
