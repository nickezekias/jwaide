/* eslint-disable @typescript-eslint/no-explicit-any */
import { ref } from 'vue'
import * as zod from 'zod'
import { useI18n } from 'vue-i18n'
import { useToast } from 'primevue/usetoast' // Import Toast Service

// Absolute Imports
import { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'
import { MINISTRY_FORM_CONFIG } from '@/app/features/ministry/presentation/constants/ministry-form-config'

export const useMinistryForm = () => {
  const { t } = useI18n()
  const toast = useToast() // Initialize Toast
  const isLoading = ref(false)

  const VALID_TYPES = Object.values(MinistryContact.TYPES)

  const ministrySchema = zod.object({
    name: zod.string().trim().min(1, t('ministry.errors.name_required')),

    type: zod
      .string()
      .min(1, t('ministry.errors.type_required'))
      .refine((val) => VALID_TYPES.includes(val as any), {
        message: t('ministry.errors.type_invalid'),
      }),

    address: zod.object({
      street: zod.string().trim().min(1, t('ministry.errors.street_required')),
      city: zod.string().trim().min(1, t('ministry.errors.city_required')),
    }),
  })

  const initialValues = ref({
    name: '',
    type: '',
    address: {
      street: '',
      city: '',
    },
  })

  /**
   * 🛠️ Robust Error Handling
   * We parse the data and catch ZodErrors specifically to show a Toast.
   */
  const handleSave = async (values: any) => {
    isLoading.value = true

    try {
      // 1. Validate the data
      const validatedData = ministrySchema.parse(values)

      // 2. Call Domain Use Case (Placeholder)
      console.log('Valid Submission:', validatedData)

      toast.add({
        severity: 'success',
        summary: t('common.messages.success'),
        detail: t('ministry.messages.save_success'),
        life: 3000,
      })

      return { success: true }
    } catch (error) {
      // 3. Handle Validation Errors
      if (error instanceof zod.ZodError) {
        toast.add({
          severity: 'error',
          summary: t('common.errors.validation_title'),
          detail: t('common.errors.check_fields'),
          life: 5000,
        })
        console.error(error)
      } else {
        console.warn(error)
        // 4. Handle Unexpected/Domain Errors
        toast.add({
          severity: 'error',
          summary: t('common.errors.error'),
          detail: t('common.errors.something_went_wrong'),
          life: 5000,
        })
      }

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
