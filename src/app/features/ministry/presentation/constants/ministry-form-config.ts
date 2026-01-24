import type { FormSection } from '@/app/shared/presentation/types/form-builder'
import { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'

/**
 * 🛠️ Transformation Logic:
 * We convert the static readonly TYPES object into an array of options.
 * Key (BIBLE_STUDY) -> labelKey for i18n
 * Value ('bible_study') -> value for the Zod schema
 */
const ministryTypeOptions = Object.entries(MinistryContact.TYPES).map(([key, value]) => ({
  labelKey: `ministry.types.${key.toLowerCase()}`,
  value: value,
}))

export const MINISTRY_FORM_CONFIG: FormSection[] = [
  {
    id: 'ministry-main-section',
    titleKey: 'ministry.sections.details',
    gridCols: 2,
    fields: [
      {
        name: 'name',
        labelKey: 'ministry.fields.name',
        component: 'text',
        colSpan: 2, // Full width for the name
      },
      {
        name: 'type',
        labelKey: 'ministry.fields.type',
        component: 'select',
        props: {
          options: ministryTypeOptions,
          optionLabel: 'labelKey', // Handled by NikkSelect $t() logic
          optionValue: 'value',
          placeholder: 'ministry.placeholders.select_type',
          fluid: true,
        },
      },
      {
        name: 'visitDate',
        labelKey: 'ministry.fields.date',
        component: 'datepicker', // Assuming you'll add this to NIKK_COMPONENTS
      },
    ],
  },
  {
    id: 'ministry-address-section',
    titleKey: 'ministry.sections.address',
    gridCols: 1,
    className: 'mt-6 p-4 bg-slate-50/50 rounded-lg border border-dashed border-slate-200',
    sections: [
      {
        id: 'address-sub-grid',
        gridCols: 2,
        fields: [
          {
            name: 'address.street',
            labelKey: 'ministry.fields.street',
            component: 'text',
            colSpan: 2,
          },
          {
            name: 'address.city',
            labelKey: 'ministry.fields.city',
            component: 'text',
          },
          {
            name: 'address.postalCode',
            labelKey: 'ministry.fields.zip',
            component: 'text',
          },
        ],
      },
    ],
  },
]
