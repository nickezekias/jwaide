/* eslint-disable @typescript-eslint/no-explicit-any */
import { ref } from 'vue'
import * as zod from 'zod'
import { useI18n } from 'vue-i18n'

// Absolute Imports
import { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'
import { MINISTRY_FORM_CONFIG } from '@/app/features/ministry/presentation/constants/ministry-form-config'

export const useMinistryForm = () => {
  const { t } = useI18n()
  const isLoading = ref(false)

  // Get the raw values from your static entity (e.g., ['bible_study', 'return_visit'])
  const VALID_TYPES = Object.values(MinistryContact.TYPES)

  /**
   * 🛠️ THE CLEAN SOLUTION:
   * We use zod.string() + .refine() to avoid the zod.enum overload mess.
   * This is more flexible and handles the localization perfectly.
   */
  const ministrySchema = zod.object({
    name: zod.string().trim().min(1, t('ministry.errors.name_required')),

    /**
     * Fix for the zod.enum error:
     * 1. It's a string.
     * 2. It cannot be empty (.min(1) catches the "required" state).
     * 3. It must exist in our Domain Entity list (.refine() catches "invalid" state).
     */
    type: zod
      .string()
      .min(1, t('ministry.errors.type_required')) // Catches empty selection
      .refine((val) => VALID_TYPES.includes(val as any), {
        message: t('ministry.errors.type_invalid'), // Catches hacked/wrong values
      }),

    address: zod.object({
      street: zod.string().trim().min(1, t('ministry.errors.street_required')),
      city: zod.string().trim().min(1, t('ministry.errors.city_required')),
    }),
  })

  const initialValues = ref({
    name: '',
    type: '', // Empty string works with .min(1) to trigger "Required"
    address: {
      street: '',
      city: '',
    },
  })

  const handleSave = async (values: any) => {
    isLoading.value = true
    try {
      const validatedData = ministrySchema.parse(values)
      console.log('Valid Submission:', validatedData)
      return { success: true }
    } catch (error) {
      console.error('Validation failed', error)
      return { success: false, error }
    } finally {
      isLoading.value = false
    }
  }

  return {
    ministrySchema,
    initialValues,
    isLoading,
    handleSave,
    formSections: MINISTRY_FORM_CONFIG,
  }
}
