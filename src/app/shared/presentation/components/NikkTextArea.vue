<script setup lang="ts">
import { useAttrs, useId } from 'vue'
import type { TextareaProps, TextareaSlots } from 'primevue/textarea'

// PrimeVue Core Components
import PrimeTextarea from 'primevue/textarea'
import PrimeFloatLabel from 'primevue/floatlabel'
import PrimeMessage from 'primevue/message'

/**
 * Senior Dev Note:
 * Textareas often require the 'autoResize' prop for a modern feel.
 * We pass this via the 'attrs' bind from the form config.
 */
interface NikkTextAreaProps extends /* @vue-ignore */ TextareaProps {
  name: string
  id?: string
  label?: string
  tLabel?: string
  hint?: string
}

const props = defineProps<NikkTextAreaProps>()

const inputId = props.id || useId()
const attrs = useAttrs()

defineSlots<TextareaSlots>()
</script>

<template>
  <div class="nikk-textarea-container flex flex-col gap-1 w-full">
    <PrimeFloatLabel variant="on">
      <PrimeTextarea
        v-bind="attrs"
        :id="inputId"
        :name="props.name"
        class="w-full"
        :auto-resize="attrs['auto-resize'] !== false"
        rows="3"
      >
        <template v-for="(_, name) in $slots as any" :key="name" #[name]="slotProps">
          <slot :name="name as keyof TextareaSlots" v-bind="slotProps || {}" />
        </template>
      </PrimeTextarea>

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

.nikk-textarea-container :deep(.p-textarea) {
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
