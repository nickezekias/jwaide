import type { FormSection } from '@/app/shared/presentation/types/form-builder'
import { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'

/**
 * 🛠️ Transformation Logic:
 * Maps Domain types to i18n keys found in en.json: features.ministry.contacts.types.*
 */
const ministryTypeOptions = Object.values(MinistryContact.TYPES).map((value) => ({
  // value is already 'bible_study', 'return_visit', etc.
  labelKey: `features.ministry.contacts.types.${value}`,
  value: value,
}))

export const MINISTRY_FORM_CONFIG: FormSection[] = [
  {
    id: 'ministry-main-section',
    titleKey: 'features.ministry.contacts.form.sections.identity',
    gridCols: 2,
    fields: [
      {
        name: 'name',
        tLabel: 'features.ministry.contacts.form.fields.name.label',
        component: 'text',
        colSpan: 2,
      },
      {
        name: 'type',
        tLabel: 'features.ministry.contacts.form.fields.type.label',
        component: 'select',
        props: {
          options: ministryTypeOptions,
          optionLabel: 'labelKey',
          optionValue: 'value',
          fluid: true,
          placeholderKey: 'shared.placeholders.select', // Added shared placeholder
        },
      },
    ],
  },
  {
    id: 'ministry-address-section',
    titleKey: 'features.ministry.contacts.form.sections.location',
    gridCols: 1,
    className: 'mt-6 p-6 bg-slate-50/50 rounded-xl border border-dashed border-slate-200',
    sections: [
      {
        id: 'address-sub-grid',
        gridCols: 2,
        fields: [
          {
            name: 'address.street',
            tLabel: 'features.ministry.contacts.form.fields.street.label',
            component: 'text',
            colSpan: 2,
          },
          {
            name: 'address.city',
            tLabel: 'features.ministry.contacts.form.fields.city.label',
            component: 'text',
          },
          {
            name: 'address.postalCode',
            tLabel: 'features.ministry.contacts.form.fields.zip.label',
            component: 'text',
          },
        ],
      },
    ],
  },
  {
    id: 'ministry-notes-section',
    titleKey: 'features.ministry.contacts.form.sections.notes',
    gridCols: 1,
    fields: [
      {
        name: 'notes',
        tLabel: 'features.ministry.contacts.form.fields.notes.label',
        component: 'textarea', // Assuming textarea support in builder
        props: {
          rows: 3,
          autoResize: true,
        },
      },
    ],
  },
]
