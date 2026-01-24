// src/app/features/ministry/domain/entities/ministry-contact.ts

import { DomainError } from '@/app/shared/domain/errors/domain-error'
import { Address } from '@/app/shared/domain/value-objects/address'
import { PhoneNumber } from '@/app/shared/domain/value-objects/phone-number'
import { BaseEntity, type BaseEntityProps } from '@/app/shared/domain/entities/base-entity'

/**
 * Business-specific attributes for the MinistryContact.
 * We extend BaseEntityProps to inherit id, createdAt, and updatedAt.
 */
export interface MinistryContactProps extends BaseEntityProps {
  name: string
  gender?: string
  age?: string
  type: (typeof MinistryContact.TYPES)[keyof typeof MinistryContact.TYPES]
  priority: number
  address: Address
  notes?: string
  readonly phones: readonly PhoneNumber[]
}

export class MinistryContact extends BaseEntity {
  /**
   * Static Dictionary: The single source of truth for contact classifications.
   */
  public static readonly TYPES = {
    BIBLE_STUDY: 'bible_study',
    RETURN_VISIT: 'return_visit',
    DO_NOT_VISIT: 'do_not_visit',
    FORWARDED: 'forwarded',
    NOT_INTERESTED: 'not_interested',
    MAGAZINE_ROUTE: 'magazine_route',
  } as const

  private readonly props: MinistryContactProps

  constructor(props: MinistryContactProps) {
    super(props)
    this.validate(props)
    this.props = Object.freeze({
      ...props,
      phones: Object.freeze([...props.phones]),
    })
  }

  private validate(props: MinistryContactProps): void {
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

  get neighborhood(): string | undefined {
    return this.props.address.neighborhood
  }

  // --- Domain Logic ---

  public shouldVisit(): boolean {
    const restricted: string[] = [
      MinistryContact.TYPES.DO_NOT_VISIT,
      MinistryContact.TYPES.NOT_INTERESTED,
    ]
    return !restricted.includes(this.props.type)
  }

  /**
   * Converts the Entity into a plain JavaScript object (DTO).
   */
  public toDTO() {
    return {
      // Identity & Metadata from Base
      id: this.id,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      // Business props
      name: this.props.name,
      gender: this.props.gender,
      age: this.props.age,
      type: this.props.type,
      priority: this.props.priority,
      notes: this.props.notes,
      // Value Object flattening
      address: this.props.address.toValue(),
      phones: this.props.phones.map((phone) => phone.toValue()),
    }
  }
}
