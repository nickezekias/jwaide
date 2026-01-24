<script setup lang="ts">
import { useAttrs, useId } from 'vue'
import type { SelectProps, SelectSlots } from 'primevue/select'

import PrimeSelect from 'primevue/select'
import PrimeFloatLabel from 'primevue/floatlabel'
import PrimeMessage from 'primevue/message'

interface NikkSelectProps extends /* @vue-ignore */ SelectProps {
  id?: string
  label?: string
  tLabel?: string
  isError?: boolean
  errorHelpLabel?: string
  hint?: string
}

const props = withDefaults(defineProps<NikkSelectProps>(), {
  isError: false,
})

const selectId = props.id || useId()
const errorId = `${selectId}-error`
const attrs = useAttrs()

defineSlots<SelectSlots>()
</script>

<template>
  <div class="nikk-select-container flex flex-col gap-1 w-full">
    <PrimeFloatLabel variant="on">
      <PrimeSelect
        v-bind="attrs"
        :id="selectId"
        :invalid="isError"
        :aria-describedby="isError ? errorId : undefined"
        class="w-full"
      >
        <template v-for="(_, name) in $slots as any" :key="name" #[name]="slotProps">
          <slot :name="name as keyof SelectSlots" v-bind="slotProps || {}" />
        </template>
      </PrimeSelect>

      <label :for="selectId">
        {{ tLabel ? $t(tLabel) : label || '' }}
      </label>
    </PrimeFloatLabel>

    <div v-if="isError || hint" class="message-wrapper">
      <transition name="p-message-toggle">
        <PrimeMessage
          v-if="isError && errorHelpLabel"
          :id="errorId"
          severity="error"
          variant="simple"
          size="small"
        >
          {{ errorHelpLabel }}
        </PrimeMessage>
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
  font-size: 0.85rem;
}
.nikk-select-container :deep(.p-select) {
  width: 100%;
}
</style>
