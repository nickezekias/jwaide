import NikkSelect from '@/app/shared/presentation/components/NikkSelect.vue'
/* import NikkInputText from '@/app/shared/presentation/components/NikkInputText.vue';
import NikkDatePicker from '@/app/shared/presentation/components/NikkDatePicker.vue';
import NikkInputPassword from '@/app/shared/presentation/components/NikkInputPassword.vue';
import NikkTextArea from '@/app/shared/presentation/components/NikkTextArea.vue';
import NikkInputNumber from '@/app/shared/presentation/components/NikkInputNumber.vue';
import NikkEditor from '@/app/shared/presentation/components/NikkEditor.vue'; */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const NIKK_COMPONENTS: Record<string, any> = {
  select: NikkSelect,
  /* text: NikkInputText,
  date: NikkDatePicker,
  password: NikkInputPassword,
  textarea: NikkTextArea,
  number: NikkInputNumber,
  editor: NikkEditor */
}

export type NikkFieldType = keyof typeof NIKK_COMPONENTS
