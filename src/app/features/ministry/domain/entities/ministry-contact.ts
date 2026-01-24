// src/app/features/ministry/domain/entities/ministry-contact.ts

import { DomainError } from '@/app/shared/domain/errors/domain-error'
import { Address } from '@/app/shared/domain/value-objects/address'
import { PhoneNumber } from '@/app/shared/domain/value-objects/phone-number'

/**
 * Attributes for the MinistryContact Entity.
 * Using readonly arrays ensures data integrity across Vue 3/Pinia state.
 */
export interface MinistryContactProps {
  id: string
  name: string
  gender?: string
  age?: string
  type: (typeof MinistryContact.TYPES)[keyof typeof MinistryContact.TYPES]
  priority: number
  address: Address
  notes?: string
  readonly phones: readonly PhoneNumber[]
  createdAt: Date
  updatedAt: Date
}

export class MinistryContact {
  /**
   * Static Dictionary: The single source of truth for contact classifications.
   * Centralizes localized business logic for the entire feature.
   */
  public static readonly TYPES = {
    BIBLE_STUDY: 'bible_study',
    RETURN_VISIT: 'return_visit',
    DO_NOT_VISIT: 'do_not_visit',
    FORWARDED: 'forwarded',
    NOT_INTERESTED: 'not_interested',
    MAGAZINE_ROUTE: 'magazine_route',
  } as const

  private props: MinistryContactProps // Senior Note: removed readonly to allow hydration re-assignment

  constructor(props: MinistryContactProps) {
    this.validate(props)

    /**
     * Defensive copy and deep freeze (shallow level for performance).
     * Prevents mutations from the Data Layer or UI components.
     */
    this.props = Object.freeze({
      ...props,
      phones: Object.freeze([...props.phones]),
    })
  }

  /**
   * Domain Validation Logic.
   * Throws domain-specific errors with i18n keys for standard PrimeToast handling.
   */
  private validate(props: MinistryContactProps): void {
    if (!props.id) throw new DomainError('errors.contact.id_required')
    if (!props.name || props.name.trim().length < 2) {
      throw new DomainError('errors.contact.name_invalid')
    }

    const validTypes = Object.values(MinistryContact.TYPES) as string[]
    if (!validTypes.includes(props.type)) {
      throw new DomainError('errors.contact.type_invalid')
    }

    if (props.priority < 1 || props.priority > 5) {
      throw new DomainError('errors.contact.priority_out_of_range')
    }
  }

  // --- Getters ---

  get id(): string {
    return this.props.id
  }
  get name(): string {
    return this.props.name
  }
  get gender(): string | undefined {
    return this.props.gender
  }
  get age(): string | undefined {
    return this.props.age
  }
  get type() {
    return this.props.type
  }
  get priority(): number {
    return this.props.priority
  }
  get address(): Address {
    return this.props.address
  }
  get notes(): string | undefined {
    return this.props.notes
  }
  get phones(): readonly PhoneNumber[] {
    return this.props.phones
  }
  get createdAt(): Date {
    return this.props.createdAt
  }
  get updatedAt(): Date {
    return this.props.updatedAt
  }

  /**
   * Domain Alias: Neighborhood.
   * Bridges technical 'quarter' terminology with consumer-facing 'neighborhood'.
   */
  get neighborhood(): string | undefined {
    return this.props.address.neighborhood
  }

  // --- Domain Logic ---

  /**
   * Evaluates if the contact should be actively worked in the field.
   * Centralizes restricted status logic (e.g., Do Not Visit).
   */
  public shouldVisit(): boolean {
    const restricted: string[] = [
      MinistryContact.TYPES.DO_NOT_VISIT,
      MinistryContact.TYPES.NOT_INTERESTED,
    ]
    return !restricted.includes(this.props.type)
  }

  /**
   * Checks for presence of contact numbers. Useful for UI visibility logic.
   */
  public hasContactInfo(): boolean {
    return this.props.phones.length > 0
  }

  /**
   * Helper for PrimeVue templates to determine badge color based on priority.
   */
  public isUrgent(): boolean {
    return this.props.priority >= 4 && this.shouldVisit()
  }

  /**
   * Domain-level hydration for persistence consistency.
   * Senior Note: Since props are frozen, we create a new frozen state.
   */
  public hydrateCreatedAt(date: Date): void {
    if (!this.props.createdAt) {
      this.props = Object.freeze({
        ...this.props,
        createdAt: date,
      })
      this.validate(this.props)
    }
  }

  public hydrateUpdatedAt(date: Date): void {
    this.props = Object.freeze({
      ...this.props,
      updatedAt: date,
    })
    this.validate(this.props)
  }

  /**
   * Converts the Entity into a plain JavaScript object (DTO).
   * This flattens Domain Value Objects into primitives, ensuring the
   * Infrastructure layer (Firestore) receives serializable data.
   */
  public toDTO() {
    return {
      ...this.props,
      // Delegate flattening to the Value Objects themselves
      address: this.props.address.toValue(),
      phones: this.props.phones.map((phone) => phone.toValue()),
      // Ensure Dates are preserved as Date objects for the Firestore driver
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
    }
  }
}
