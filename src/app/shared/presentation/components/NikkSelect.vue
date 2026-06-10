<script setup lang="ts">
import { useAttrs, useId } from 'vue'
import type { SelectProps, SelectSlots } from 'primevue/select'

// PrimeVue Core Components
import PrimeSelect from 'primevue/select'
import PrimeFloatLabel from 'primevue/floatlabel'
import PrimeMessage from 'primevue/message'

/**
 * Senior Dev Note:
 * We must include 'name' in our interface.
 * This is the key that links this component to the Zod schema path.
 */
interface NikkSelectProps extends /* @vue-ignore */ SelectProps {
  name: string
  id?: string
  label?: string
  tLabel?: string
  hint?: string
}

const props = defineProps<NikkSelectProps>()

const selectId = props.id || useId()
const attrs = useAttrs()

defineSlots<SelectSlots>()
</script>

<template>
  <div class="nikk-select-container flex flex-col gap-1 w-full">
    <PrimeFloatLabel variant="on">
      <PrimeSelect v-bind="attrs" :id="selectId" :name="props.name" class="w-full">
        <template v-for="(_, name) in $slots as any" :key="name" #[name]="slotProps">
          <slot :name="name as keyof SelectSlots" v-bind="slotProps || {}" />
        </template>
      </PrimeSelect>

      <label :for="selectId">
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

.nikk-select-container :deep(.p-select) {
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
