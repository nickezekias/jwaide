/* eslint-disable @typescript-eslint/no-explicit-any */
import { ref, computed, watch } from 'vue'
import * as zod from 'zod'
import { useI18n } from 'vue-i18n'
import { useToast } from 'primevue/usetoast'
import { zodResolver } from '@primevue/forms/resolvers/zod'

// Absolute Imports
import { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'
import { MINISTRY_FORM_CONFIG } from '@/app/features/ministry/presentation/constants/ministry-form-config'
import { useContactStore } from '@/app/features/ministry/presentation/stores/contact-store'
import { Address } from '@/app/shared/domain/value-objects/address'
import { MinistryMapper } from '../../../data/mappers/ministry-mapper'

export const useForm = (existingContactGetter: () => MinistryContact | null | undefined) => {
  const existingContact = computed(() => existingContactGetter())
  console.log('IS EXISTING CONTACT', existingContact)
  const { t } = useI18n()
  const toast = useToast()
  const store = useContactStore()
  const isEditMode = computed(() => !!existingContact.value)

  // We use the store's loading state to keep the UI in sync
  const isLoading = ref(false)

  const VALID_TYPES = Object.values(MinistryContact.TYPES)

  const contactSchema = zod.object({
    name: zod.string().trim().min(1, t('features.ministry.contacts.form.errors.name_required')),
    type: zod
      .string()
      .min(1, t('features.ministry.contacts.form.errors.type_required'))
      .refine((val) => VALID_TYPES.includes(val as any), {
        message: t('features.ministry.contacts.form.errors.type_invalid'),
      }),
    // address: zod.object({
    /* street: zod
        .string()
        .trim()
        .min(1, t('features.ministry.contacts.form.errors.street_required')), */
    /* city: zod.string().trim().min(1, t('features.ministry.contacts.form.errors.city_required')),
      quarter: zod
        .string()
        .trim()
        .min(1, t('features.ministry.contacts.form.errors.quarter_required')), // Added per drawer requirements
      landmark: zod.string().optional(), */
    // }),
    'address.city': zod
      .string()
      .trim()
      .min(1, t('features.ministry.contacts.form.errors.city_required')),
    'address.quarter': zod
      .string()
      .trim()
      .min(1, t('features.ministry.contacts.form.errors.quarter_required')),
    'address.landmark': zod.string().optional(),
    notes: zod.string().optional(),
  })

  const mapToForm = (contact?: MinistryContact | null) => ({
    name: contact?.name ?? '',
    type: contact?.type ?? '',
    /* address: {
      street: contact?.address?.street ?? '',
      city: contact?.address?.city ?? '',
      quarter: contact?.address?.quarter ?? '',
      landmark: contact?.address?.landmark ?? '',
    }, */
    'address.city': contact?.address?.city ?? '',
    'address.quarter': contact?.address?.quarter ?? '',
    'address.landmark': contact?.address?.landmark ?? '',
    notes: contact?.notes ?? '',
  })

  // Set initial values based on whether we are editing or creating
  const initialValues = ref(mapToForm(existingContact.value))
  console.log('initial values', initialValues.value)
  /**
   * 🔄 Reactivity Guard
   * Ensures that if the drawer receives a new contact prop, the form resets its values.
   */
  watch(
    () => existingContact.value,
    (newContact) => {
      initialValues.value = mapToForm(newContact)
    },
    { immediate: true },
  )

  /**
   * 🏗️ Smart Orchestration
   * This method maps the plain Form DTO back into a Rich Domain Entity.
   */
  const onSubmit = async (values: any) => {
    isLoading.value = true
    console.log('SUBMITTING VALUES', values)

    try {
      // 1. Zod Validation (already performed by resolver in UI, but kept for logic safety)
      const validatedData = contactSchema.parse(values)
      console.log('VALIDATION', validatedData)

      const contactEntity = MinistryMapper.toDomain({
        ...existingContact,
        address: {
          ...existingContact.value?.address,
          city: values['address.city'],
          quarter: values['address.quarter'],
          landmark: values['address.landmark'],
        },
        id: existingContact.value?.id,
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
      console.error('SUBMIT_ERROR', error)
      if (error instanceof zod.ZodError) {
        toast.add({
          severity: 'error',
          summary: t('common.errors.validation_title'),
          detail: t('common.errors.check_fields'),
          life: 5000,
        })
      } else {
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
    resolver: zodResolver(contactSchema),
    contactSchema,
    initialValues,
    isLoading,
    isEditMode,
    onSubmit,
    formSections: MINISTRY_FORM_CONFIG,
  }
}
