<script setup lang="ts">
import { useAttrs, useId } from 'vue'
import type { DatePickerProps, DatePickerSlots } from 'primevue/datepicker'

// PrimeVue Core Components
import PrimeDatePicker from 'primevue/datepicker'
import PrimeFloatLabel from 'primevue/floatlabel'
import PrimeMessage from 'primevue/message'

/**
 * Senior Dev Note:
 * Standardizing the interface allows the FormBuilder to pass
 * date-specific props like 'showIcon', 'showTime', or 'selectionMode'
 * via the 'attrs' bind in the config.
 */
interface NikkDatePickerProps extends /* @vue-ignore */ DatePickerProps {
  name: string
  id?: string
  label?: string
  tLabel?: string
  hint?: string
}

const props = defineProps<NikkDatePickerProps>()

const inputId = props.id || useId()
const attrs = useAttrs()

defineSlots<DatePickerSlots>()
</script>

<template>
  <div class="nikk-date-picker-container flex flex-col gap-1 w-full">
    <PrimeFloatLabel variant="on">
      <PrimeDatePicker
        v-bind="attrs"
        :id="inputId"
        :input-id="inputId"
        :name="props.name"
        class="w-full"
        :show-icon="attrs['show-icon'] !== false"
        icon-display="input"
      >
        <template v-for="(_, name) in $slots as any" :key="name" #[name]="slotProps">
          <slot :name="name as keyof DatePickerSlots" v-bind="slotProps || {}" />
        </template>
      </PrimeDatePicker>

      <label :for="inputId">
        {{ tLabel ? $t(tLabel) : label || '' }}
      </label>
    </PrimeFloatLabel>

    <div class="message-wrapper min-h-[1.25rem]">
      <transition name="p-message-toggle" mode="out-in">
        <PrimeMessage
          v-if="props.name"
          :name="props.name"
          severity="error"
          variant="simple"
          size="small"
        />
        <PrimeMessage v-else-if="hint" severity="secondary" variant="simple" size="small">
          {{ hint }}
        </PrimeMessage>
      </transition>
    </div>
  </div>
</template>

<style scoped>
:deep(.p-message-content) {
  padding: 0;
}

:deep(.p-message-text) {
  font-size: 0.8rem;
  font-weight: 500;
}

/* * PrimeDatePicker renders a wrapper. 
 * We must ensure the internal input and wrapper are full width for the grid. 
 */
.nikk-date-picker-container :deep(.p-datepicker) {
  width: 100%;
}

.nikk-date-picker-container :deep(.p-datepicker-input) {
  width: 100%;
}

/* Smooth layout transitions for validation messages */
.p-message-toggle-enter-active,
.p-message-toggle-leave-active {
  transition: all 0.2s ease-in-out;
}
.p-message-toggle-enter-from,
.p-message-toggle-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}
</style>
