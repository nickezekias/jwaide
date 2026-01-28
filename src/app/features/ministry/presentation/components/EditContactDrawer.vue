<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import PrimeDrawer from 'primevue/drawer'
import PrimeButton from 'primevue/button'
import { Form } from '@primevue/forms'

// Components & Logic - Absolute Imports
import NikkInputText from '@/app/shared/presentation/components/NikkInputText.vue'
import NikkSelect from '@/app/shared/presentation/components/NikkSelect.vue'
import NikkTextArea from '@/app/shared/presentation/components/NikkTextArea.vue'
import { useForm } from '@/app/features/ministry/presentation/composables/contacts/use-form'
import type { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'

const props = defineProps<{
  contact?: MinistryContact | null
}>()

const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()

/**
 * Senior Architecture Note:
 * The 'contact' prop is passed to useForm. The composable's internal watcher
 * will handle resetting initialValues if the prop changes while the drawer is open.
 */
const { resolver, initialValues, onSubmit, isLoading, isEditMode } = useForm(
  props.contact ?? undefined,
)

// Responsive positioning for Native Feel
const drawerPosition = ref(window.innerWidth < 768 ? 'bottom' : 'right')

const title = computed(() =>
  isEditMode.value ? t('shared.actions.edit') : t('shared.actions.create'),
)

/**
 * 🚀 Submission Handler
 * Bridges the PrimeForm submit event to our composable logic.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const onFormSubmit = async (params: any) => {
  const result = await onSubmit(params.values)
  if (result.success) {
    visible.value = false
  }
}
</script>

<template>
  <PrimeDrawer
    v-model:visible="visible"
    :position="drawerPosition"
    header=" "
    class="!w-full md:!w-[500px] !h-[92vh] md:!h-full rounded-t-3xl md:rounded-t-none border-none shadow-2xl transition-all duration-300"
  >
    <template #header>
      <div class="flex flex-col gap-1">
        <h2 class="text-xl font-bold tracking-tight">
          {{ title }}
        </h2>
        <p class="text-sm font-medium italic">
          {{ t('features.ministry.contacts.index.subtitle') }}
        </p>
      </div>
    </template>

    <Form
      :resolver="resolver"
      :initial-values="initialValues"
      @submit="onFormSubmit"
      class="flex flex-col h-full"
    >
      <div class="flex-1 overflow-y-auto px-1 py-4 flex flex-col gap-6">
        <NikkInputText
          name="name"
          :label="t('features.ministry.contacts.form.fields.name.label')"
          required
        />

        <NikkSelect
          name="type"
          :label="t('features.ministry.contacts.form.fields.type.label')"
          required
        />

        <div
          class="flex flex-col gap-4 p-4 border border-surface rounded-2xl bg-surface-50/30 dark:bg-surface-900/10"
        >
          <div class="grid grid-cols-2 gap-4">
            <NikkInputText
              name="address.city"
              :label="t('features.ministry.contacts.form.fields.city.label')"
            />
            <NikkInputText
              name="address.quarter"
              :label="t('features.ministry.contacts.form.fields.quarter.label')"
              required
            />
          </div>

          <NikkInputText name="address.landmark" :label="t('shared.placeholders.none')" />
        </div>

        <NikkTextArea
          name="notes"
          :label="t('features.ministry.contacts.form.fields.notes.label')"
          rows="5"
          autoResize
        />
      </div>

      <footer
        class="pt-6 pb-4 border-t border-surface flex items-center gap-3 mt-auto bg-white dark:bg-surface-950"
      >
        <PrimeButton
          :label="t('shared.actions.cancel')"
          severity="secondary"
          variant="text"
          class="flex-1 !rounded-xl"
          @click="visible = false"
        />
        <PrimeButton
          type="submit"
          :label="t('shared.actions.save')"
          class="flex-1 !rounded-xl font-bold"
          :loading="isLoading"
        />
      </footer>
    </Form>
  </PrimeDrawer>
</template>

<!-- <style scoped>
@media (max-width: 767px) {
  :deep(.p-drawer-header) {
    @apply pt-8 relative;
  }
  /* The native "Grab Handle" for mobile bottom sheets */
  :deep(.p-drawer-header)::before {
    content: '';
    @apply absolute top-3 left-1/2 -translate-x-1/2 w-10 h-1 bg-surface-300 rounded-full;
  }
}
</style> -->
