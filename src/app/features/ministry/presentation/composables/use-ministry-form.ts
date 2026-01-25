/* eslint-disable @typescript-eslint/no-explicit-any */
import { ref } from 'vue'
import * as zod from 'zod'
import { useI18n } from 'vue-i18n'
import { useToast } from 'primevue/usetoast'

// Absolute Imports
import { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'
import { MINISTRY_FORM_CONFIG } from '@/app/features/ministry/presentation/constants/ministry-form-config'
import { useMinistryStore } from '@/app/features/ministry/presentation/stores/ministry-store'
import { Address } from '@/app/shared/domain/value-objects/address'

export const useMinistryForm = (existingContact?: MinistryContact) => {
  const { t } = useI18n()
  const toast = useToast()
  const store = useMinistryStore()

  // We use the store's loading state to keep the UI in sync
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

  // Set initial values based on whether we are editing or creating
  const initialValues = ref({
    name: existingContact?.name ?? '',
    type: existingContact?.type ?? '',
    address: {
      street: existingContact?.address.street ?? '',
      city: existingContact?.address.city ?? '',
    },
  })

  /**
   * 🏗️ Smart Orchestration
   * This method maps the plain Form DTO back into a Rich Domain Entity.
   */
  const handleSave = async (values: any) => {
    isLoading.value = true

    try {
      // 1. Zod Validation
      const validatedData = ministrySchema.parse(values)

      // 2. Map DTO to Entity/Value Objects
      // We reconstruct the VOs here so the Entity remains valid
      const address = new Address({
        ...validatedData.address,
        countryCode: 'GA', // Default for your context
      })

      const contactEntity = new MinistryContact({
        id: existingContact?.id ?? crypto.randomUUID(),
        name: validatedData.name,
        type: validatedData.type as any,
        address: address,
        priority: existingContact?.priority ?? 3,
        phones: existingContact?.phones ?? [],
        createdAt: existingContact?.createdAt ?? new Date(),
        updatedAt: new Date(), // Always refresh on save
      })

      // 3. Delegate Persistence to the Store
      await store.saveContact(contactEntity)

      toast.add({
        severity: 'success',
        summary: t('common.messages.success'),
        detail: t('ministry.messages.save_success'),
        life: 3000,
      })

      return { success: true }
    } catch (error: any) {
      if (error instanceof zod.ZodError) {
        toast.add({
          severity: 'error',
          summary: t('common.errors.validation_title'),
          detail: t('common.errors.check_fields'),
          life: 5000,
        })
      } else {
        // Handle Domain or Infrastructure Errors (from the Store)
        toast.add({
          severity: 'error',
          summary: t('common.errors.error'),
          detail: error.message || t('common.errors.something_went_wrong'),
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
