<script setup lang="ts">
import { useAttrs, useId } from 'vue'
import type { PasswordProps, PasswordSlots } from 'primevue/password'

// PrimeVue Core Components
import PrimePassword from 'primevue/password'
import PrimeFloatLabel from 'primevue/floatlabel'
import PrimeMessage from 'primevue/message'

/**
 * Senior Dev Note:
 * We use 'toggleMask' by default in the config for better UX.
 * The 'name' prop is crucial for PrimeVue 4 Form integration.
 */
interface NikkInputPasswordProps extends /* @vue-ignore */ PasswordProps {
  name: string
  id?: string
  label?: string
  tLabel?: string
  hint?: string
}

const props = defineProps<NikkInputPasswordProps>()

const inputId = props.id || useId()
const attrs = useAttrs()

defineSlots<PasswordSlots>()
</script>

<template>
  <div class="nikk-input-password-container flex flex-col gap-1 w-full">
    <PrimeFloatLabel variant="on">
      <PrimePassword
        v-bind="attrs"
        :id="inputId"
        :input-id="inputId"
        :name="props.name"
        class="w-full"
        :toggle-mask="attrs['toggle-mask'] !== false"
      >
        <template v-for="(_, name) in $slots as any" :key="name" #[name]="slotProps">
          <slot :name="name as keyof PasswordSlots" v-bind="slotProps || {}" />
        </template>
      </PrimePassword>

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

/* * Password component has a unique structure where the input is nested 
 * inside a span. We force both to be full-width for our grid.
 */
.nikk-input-password-container :deep(.p-password),
.nikk-input-password-container :deep(.p-password-input) {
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
