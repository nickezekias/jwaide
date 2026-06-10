/* eslint-disable @typescript-eslint/no-explicit-any */
import { ref, computed, watch } from 'vue'
import * as zod from 'zod'
import { useI18n } from 'vue-i18n'
import { useToast } from 'primevue/usetoast'
import { zodResolver } from '@primevue/forms/resolvers/zod'

// Absolute Imports - Clean Architecture Presentation Layer
import { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'
import { MINISTRY_FORM_CONFIG } from '@/app/features/ministry/presentation/constants/ministry-form-config'
import { useContactStore } from '@/app/features/ministry/presentation/stores/contact-store'
import { MinistryMapper } from '@/app/features/ministry/data/mappers/ministry-mapper'

export const useForm = (existingContactGetter: () => MinistryContact | null | undefined) => {
  const { t } = useI18n()
  const toast = useToast()
  const store = useContactStore()

  // Computed helper for reactivity
  const existingContact = computed(() => existingContactGetter())
  const isEditMode = computed(() => !!existingContact.value)
  const isLoading = ref(false)

  const VALID_TYPES = Object.values(MinistryContact.TYPES)

  /**
   * 🛡️ Presentation Schema (Flat)
   * Designed specifically for the NikkFormBuilder's inability to resolve nested paths.
   */
  const contactSchema = zod.object({
    name: zod.string().trim().min(1, t('features.ministry.contacts.form.errors.name_required')),
    type: zod
      .string()
      .min(1, t('features.ministry.contacts.form.errors.type_required'))
      .refine((val) => VALID_TYPES.includes(val as any), {
        message: t('features.ministry.contacts.form.errors.type_invalid'),
      }),
    'address.city': zod
      .string()
      /* .trim()
      .min(1, t('features.ministry.contacts.form.errors.city_required')) */
      .optional(),
    'address.quarter': zod
      .string()
      /* .trim()
      .min(1, t('features.ministry.contacts.form.errors.quarter_required')) */
      .optional(),
    'address.landmark': zod.string().optional(),
    notes: zod.string().optional(),
  })

  /**
   * 🔄 Domain -> UI Mapper (Flattening)
   */
  const mapToForm = (contact?: MinistryContact | null) => ({
    name: contact?.name ?? '',
    type: contact?.type ?? '',
    'address.city': contact?.address?.city ?? '',
    'address.quarter': contact?.address?.quarter ?? '',
    'address.landmark': contact?.address?.landmark ?? '',
    notes: contact?.notes ?? '',
  })

  const initialValues = ref(mapToForm(existingContact.value))
  console.log('Initial Values:', initialValues.value)

  /**
   * 🔄 Reactivity Guard
   * Forces UI refresh when the source prop changes (e.g., clicking different table rows).
   */
  watch(
    () => existingContact.value,
    (newContact) => {
      initialValues.value = mapToForm(newContact)
    },
    { immediate: true },
  )

  /**
   * 🏗️ Business Logic Orchestration
   * Translates the Flat UI DTO back into the Nested Domain structure.
   */
  const onSubmit = async (values: any) => {
    console.log('FORM VALUES RECEIVED:', values) // 👈 Is it { "address.city": "..." } or { address: { city: "..." } }?
    isLoading.value = true

    try {
      // 1. UI validation
      const validatedData = contactSchema.parse(values)

      // 2. Structural Translation (Re-nesting for the Domain Entity)
      const domainPayload = {
        ...validatedData,
        id: existingContact.value?.id, // Preserve ID for updates
        address: {
          // city: validatedData['address.city'],
          // quarter: validatedData['address.quarter'],
          city: 'Lajma',
          quarter: 'Hotel',
          landmark: validatedData['address.landmark'],
          // Preserve fields not handled by this specific form
          street: existingContact.value?.address?.street ?? '',
          countryCode: existingContact.value?.address?.countryCode ?? '',
        },
      }

      // 3. Entity Creation & Persistence
      const contactEntity = MinistryMapper.toDomain(domainPayload)
      await store.saveContact(contactEntity)

      toast.add({
        severity: 'success',
        summary: t('common.messages.success'),
        detail: t('features.ministry.messages.save_success'),
        life: 3000,
      })

      return { success: true }
    } catch (error: any) {
      console.error('[MinistryForm] Submit Error:', error)

      const isZod = error instanceof zod.ZodError
      toast.add({
        severity: 'error',
        summary: t(isZod ? 'common.errors.validation_title' : 'common.errors.error'),
        detail: isZod
          ? t('common.errors.check_fields')
          : error.message || t('common.errors.something_went_wrong'),
        life: 5000,
      })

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
