import type { NikkFieldType } from '@/app/shared/presentation/components/form-builder/component-registry'

/**
 * FormField
 * Represents the leaf node of our form tree.
 */
export interface FormField {
  name: string // Maps to the key in your Zod schema (e.g., 'address.city')
  tLabel?: string // i18n key (snake_case)
  label?: string // Not localized label fallback
  component: NikkFieldType // Restricted to our registry: 'text' | 'select' | 'date' etc.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  props?: Record<string, any> // Extra PrimeVue/Nikk props (options, rows, min/max)
  colSpan?: number // Grid span (1-12)
}

/**
 * FormSection
 * The recursive heart of the Form Builder.
 * A section can contain fields, OTHER sections, or both.
 */
export interface FormSection {
  id: string // Unique identifier for Vue keys
  titleKey?: string // i18n title for this grouping
  gridCols?: number // Layout: How many columns for this specific section

  /** * The "Unlimited" Nesting Logic:
   * By having 'sections' refer back to 'FormSection', we allow infinite depth.
   */
  fields?: FormField[]
  sections?: FormSection[]

  className?: string // Tailwind overrides for specific sections
}
