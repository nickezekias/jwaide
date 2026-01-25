import type { FormSection } from '@/app/shared/presentation/types/form-builder'
import { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'

/**
 * 🛠️ Transformation Logic:
 * Maps Domain types to i18n keys found in en.json: features.ministry.contacts.types.*
 */
const ministryTypeOptions = Object.values(MinistryContact.TYPES).map((value) => ({
  labelKey: `features.ministry.contacts.types.${value}`,
  value: value,
}))

export const MINISTRY_FORM_CONFIG: FormSection[] = [
  {
    id: 'ministry-main-section',
    titleKey: 'features.ministry.contacts.form.sections.identity',
    gridCols: 2,
    // Senior Note: Using standard surface borders for the flat aesthetic
    className: 'mb-8 pb-8 border-b border-surface',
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
          placeholderKey: 'shared.placeholders.select',
        },
      },
      {
        name: 'priority',
        tLabel: 'features.ministry.contacts.form.fields.priority.label',
        component: 'number', // Assuming number/slider support
        props: {
          min: 1,
          max: 5,
          showButtons: true,
        },
      },
    ],
  },
  {
    id: 'ministry-address-section',
    titleKey: 'features.ministry.contacts.form.sections.location',
    gridCols: 1,
    /**
     * 🛡️ Flat Design Transition:
     * Removed 'bg-slate-50', 'rounded-xl', and 'border-dashed'.
     * Replaced with a clean, solid border and consistent padding.
     */
    className: 'mb-8 p-6 border border-surface rounded-lg',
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
            name: 'address.quarter', // Corrected to use quarter as per your domain
            tLabel: 'features.ministry.contacts.form.fields.quarter.label',
            component: 'text',
          },
          {
            name: 'address.city',
            tLabel: 'features.ministry.contacts.form.fields.city.label',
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
        component: 'textarea',
        props: {
          rows: 3,
          autoResize: true,
          class: 'w-full',
        },
      },
    ],
  },
]
