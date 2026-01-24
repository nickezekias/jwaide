<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { FormSection } from '@/app/shared/presentation/types/form-builder'
import { NIKK_COMPONENTS } from './component-registry'

// PrimeVue for error feedback
import PrimeMessage from 'primevue/message'

interface Props {
  section: FormSection
  level?: number
}

const props = withDefaults(defineProps<Props>(), {
  level: 0,
})

const { t } = useI18n()

/**
 * Senior Design Strategy:
 * We use a level-based visual hierarchy.
 * As sections get deeper, we add left borders and subtle padding.
 */
const sectionClasses = computed(() => [
  'nikk-section transition-all duration-200',
  props.level > 0 ? 'ml-4 pl-4 border-l-2 border-slate-100 mt-4' : 'mt-8',
  props.section.className,
])

const headerClasses = computed(() => [
  'font-bold tracking-tight mb-4',
  props.level === 0 ? 'text-2xl text-slate-900' : 'text-sm text-slate-500 uppercase',
])
</script>

<template>
  <section :class="sectionClasses">
    <header v-if="section.titleKey">
      <h3 :class="headerClasses">{{ t(section.titleKey) }}</h3>
    </header>

    <div
      v-if="section.fields?.length"
      class="grid gap-x-6 gap-y-4"
      :style="{ gridTemplateColumns: `repeat(${section.gridCols || 1}, minmax(0, 1fr))` }"
    >
      <div
        v-for="field in section.fields"
        :key="field.name"
        :class="field.colSpan ? `col-span-${field.colSpan}` : 'col-span-1'"
      >
        <component
          :is="NIKK_COMPONENTS[field.component]"
          :name="field.name"
          :label="t(field.labelKey)"
          v-bind="field.props"
        />

        <PrimeMessage
          :name="field.name"
          severity="error"
          variant="simple"
          size="small"
          class="mt-1"
        />
      </div>
    </div>

    <div v-if="section.sections?.length" class="flex flex-col gap-2">
      <NikkFormSection
        v-for="sub in section.sections"
        :key="sub.id"
        :section="sub"
        :level="level + 1"
      />
    </div>
  </section>
</template>
