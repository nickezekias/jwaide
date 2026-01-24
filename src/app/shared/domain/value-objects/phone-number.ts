// src/app/shared/domain/value-objects/phone-number.ts

import { DomainError } from '@/app/shared/domain/errors/domain-error'

export interface PhoneNumberProps {
  countryCode: string // e.g., "241" for Gabon
  number: string // e.g., "77123456"
}

export class PhoneNumber {
  private readonly props: PhoneNumberProps

  constructor(props: PhoneNumberProps) {
    this.validate(props)
    this.props = Object.freeze({ ...props })
  }

  /**
   * Validation logic for international phone numbers.
   * Throws snake_case i18n keys for the presentation layer.
   */
  private validate(props: PhoneNumberProps): void {
    if (!props.countryCode || !props.number) {
      throw new DomainError('errors.phone.missing_fields')
    }

    const full = props.countryCode + props.number

    // E.164 check: total length between 7 and 15 digits, numeric only.
    if (!/^\d{7,15}$/.test(full)) {
      throw new DomainError('errors.phone.invalid_format')
    }
  }

  // --- Getters ---

  get countryCode(): string {
    return this.props.countryCode
  }
  get number(): string {
    return this.props.number
  }

  /**
   * The "Database Version" (E.164).
   * Perfect for AWS DynamoDB indexing and storage.
   * Example: "+24177123456"
   */
  get value(): string {
    return `+${this.props.countryCode}${this.props.number}`
  }

  /**
   * The "Pretty Version" for PrimeVue UI.
   * Example: "+241 77123456"
   */
  get formatted(): string {
    return `+${this.props.countryCode} ${this.props.number}`
  }

  /**
   * Static factory to rebuild the VO from a string stored in the DB.
   * Useful for the MinistryMapper.
   */
  public static fromString(e164String: string): PhoneNumber {
    const clean = e164String.replace('+', '')

    // For Gabon specifically (241), we know the code length.
    // In a global app, you'd use a lib like libphonenumber-js.
    return new PhoneNumber({
      countryCode: clean.substring(0, 3),
      number: clean.substring(3),
    })
  }

  /**
   * Value Object equality check.
   */
  public equals(other: PhoneNumber): boolean {
    return this.value === other.value
  }
}
