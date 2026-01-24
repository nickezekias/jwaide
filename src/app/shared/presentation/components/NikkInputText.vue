<script setup lang="ts">
import { useAttrs, useId } from 'vue'
import type { InputTextProps, InputTextSlots } from 'primevue/inputtext'

// PrimeVue Core Components
import PrimeInputText from 'primevue/inputtext'
import PrimeFloatLabel from 'primevue/floatlabel'
import PrimeMessage from 'primevue/message'

/**
 * Senior Dev Note:
 * Standardizing on the NikkSelect pattern ensures that the FormBuilder
 * can treat all inputs as a unified interface.
 */
interface NikkInputTextProps extends /* @vue-ignore */ InputTextProps {
  name: string
  id?: string
  label?: string
  tLabel?: string
  hint?: string
}

const props = defineProps<NikkInputTextProps>()

const inputId = props.id || useId()
const attrs = useAttrs()

// For InputText, slots are less common but we keep the pattern for extensibility
defineSlots<InputTextSlots>()
</script>

<template>
  <div class="nikk-input-container flex flex-col gap-1 w-full">
    <PrimeFloatLabel variant="on">
      <PrimeInputText v-bind="attrs" :id="inputId" :name="props.name" class="w-full">
        <template v-for="(_, name) in $slots as any" :key="name" #[name]="slotProps">
          <slot :name="name as keyof InputTextSlots" v-bind="slotProps || {}" />
        </template>
      </PrimeInputText>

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

/* Ensure InputText fills the container properly with Tailwind */
.nikk-input-container :deep(.p-inputtext) {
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
