<script setup lang="ts">
import { useAttrs, useId } from 'vue'
import type { InputNumberProps, InputNumberSlots } from 'primevue/inputnumber'

// PrimeVue Core Components
import PrimeInputNumber from 'primevue/inputnumber'
import PrimeFloatLabel from 'primevue/floatlabel'
import PrimeMessage from 'primevue/message'

/**
 * Senior Dev Note:
 * Standardizing the interface allows the FormBuilder to pass
 * numeric-specific props like 'mode', 'currency', or 'useGrouping'
 * through the 'attrs' bind.
 */
interface NikkInputNumberProps extends /* @vue-ignore */ InputNumberProps {
  name: string
  id?: string
  label?: string
  tLabel?: string
  hint?: string
}

const props = defineProps<NikkInputNumberProps>()

const inputId = props.id || useId()
const attrs = useAttrs()

defineSlots<InputNumberSlots>()
</script>

<template>
  <div class="nikk-input-number-container flex flex-col gap-1 w-full">
    <PrimeFloatLabel variant="on">
      <PrimeInputNumber
        v-bind="attrs"
        :id="inputId"
        :input-id="inputId"
        :name="props.name"
        class="w-full"
      >
        <template v-for="(_, name) in $slots as any" :key="name" #[name]="slotProps">
          <slot :name="name as keyof InputNumberSlots" v-bind="slotProps || {}" />
        </template>
      </PrimeInputNumber>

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

/* * Critical: PrimeInputNumber renders a wrapper span. 
 * We must ensure the internal input and the wrapper are full width. 
 */
.nikk-input-number-container :deep(.p-inputnumber) {
  width: 100%;
}

.nikk-input-number-container :deep(.p-inputnumber-input) {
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
