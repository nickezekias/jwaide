<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<script setup lang="ts">
import { zodResolver } from '@primevue/forms/resolvers/zod'
import type { FormSection } from '@/app/shared/presentation/types/form-builder'
import NikkFormSection from '@/app/shared/presentation/components/form-builder/NikkFormSection.vue'

// PrimeVue components
import PrimeButton from 'primevue/button'
import { Form as PrimeForm } from '@primevue/forms' // Ensure correct import for PrimeVue 4 Forms

/**
 * Senior Dev Note:
 * We use the props variable explicitly to configure the PrimeForm engine.
 * 'schema' -> used for the Zod resolver.
 * 'initialValues' -> hydration of the form fields.
 * 'loading' -> controls the UI state of the submit button.
 */
interface Props {
  schema: any
  sections: FormSection[]
  initialValues: Record<string, any>
  loading?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits(['submit', 'cancel'])

const onHandleSubmit = (e: any) => {
  // PrimeForm provides the 'valid' state and 'values' object upon submission
  if (e.valid) {
    emit('submit', e.values)
  }
}
</script>

<template>
  <PrimeForm
    :initial-values="props.initialValues"
    :resolver="zodResolver(props.schema)"
    @submit="onHandleSubmit"
    class="w-full space-y-10"
  >
    <div class="form-content">
      <NikkFormSection v-for="section in props.sections" :key="section.id" :section="section" />
    </div>

    <div class="flex justify-end items-center gap-4 pt-8 border-t border-slate-100">
      <PrimeButton
        type="button"
        :label="$t('actions.cancel')"
        severity="secondary"
        variant="text"
        @click="emit('cancel')"
        :disabled="props.loading"
      />

      <PrimeButton
        type="submit"
        :label="$t('actions.save')"
        :loading="props.loading"
        class="px-8 shadow-md"
        icon="pi pi-check"
      />
    </div>
  </PrimeForm>
</template>
