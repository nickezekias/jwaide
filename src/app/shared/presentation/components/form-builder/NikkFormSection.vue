<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { FormSection } from '@/app/shared/presentation/types/form-builder'
import { NIKK_COMPONENTS } from './component-registry'

// PrimeVue for error feedback
import PrimeMessage from 'primevue/message'

/**
 * Senior Developer Note:
 * This component is now purely functional for layout.
 * It does not need to handle 'v-model' or 'form-context' because
 * the child Nikk components will 'inject' their state from the root <PrimeForm>.
 */
interface Props {
  section: FormSection
  level?: number
}

const props = withDefaults(defineProps<Props>(), {
  level: 0,
})

const { t } = useI18n()

// Visual hierarchy logic: add indentation and borders as we go deeper
const containerClasses = computed(() => [
  'nikk-form-section transition-all duration-300',
  props.level > 0 ? 'ml-4 pl-6 border-l-2 border-slate-100 my-4' : 'mt-10',
  props.section.className,
])

const titleClasses = computed(() => [
  'font-bold tracking-tight mb-5',
  props.level === 0
    ? 'text-2xl text-slate-800'
    : 'text-sm text-slate-400 uppercase tracking-widest',
])
</script>

<template>
  <div :class="containerClasses">
    <header v-if="section.titleKey">
      <h3 :class="titleClasses">
        {{ t(section.titleKey) }}
      </h3>
    </header>

    <div
      v-if="section.fields?.length"
      class="grid gap-x-8 gap-y-5"
      :style="{ gridTemplateColumns: `repeat(${section.gridCols || 1}, minmax(0, 1fr))` }"
    >
      <div
        v-for="field in section.fields"
        :key="field.name"
        :class="field.colSpan ? `col-span-${field.colSpan}` : 'col-span-1'"
        class="flex flex-col gap-1"
      >
        <component
          :is="NIKK_COMPONENTS[field.component]"
          :name="field.name"
          :tLabel="field.tLabel ? t(field.tLabel) : undefined"
          :label="field.label ? field.label : undefined"
          v-bind="field.props"
        />

        <PrimeMessage :name="field.name" severity="error" variant="simple" size="small" />
      </div>
    </div>

    <div v-if="section.sections?.length" class="flex flex-col">
      <NikkFormSection
        v-for="subSection in section.sections"
        :key="subSection.id"
        :section="subSection"
        :level="level + 1"
      />
    </div>
  </div>
</template>
