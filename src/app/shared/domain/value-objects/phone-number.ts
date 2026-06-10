// src/app/shared/domain/value-objects/phone-number.ts

import { DomainError } from '@/app/shared/domain/errors/domain-error'

/**
 * Raw data structure for a phone number.
 * Separating code from number allows for easier UI formatting and indexing.
 */
export interface PhoneNumberProps {
  countryCode: string // e.g., "241" (Gabon)
  number: string // e.g., "77123456"
}

/**
 * PhoneNumber Value Object
 * In DDD, a phone number is defined by its value, not an ID.
 * This class ensures that no invalid phone number can ever exist within the domain.
 */
export class PhoneNumber {
  private readonly props: PhoneNumberProps

  /**
   * Private constructor ensures the class is only instantiated through
   * validation logic or the static factory.
   */
  constructor(props: PhoneNumberProps) {
    this.validate(props)
    this.props = Object.freeze({ ...props })
  }

  /**
   * Static Factory: Rebuilds a VO from a raw string.
   * Handles formats like "+24177...", "24177...", or local "077...".
   * * @param e164String The raw phone string from input or legacy sources.
   * @param defaultCountryCode The fallback code (defaults to Gabon "241").
   */
  public static fromString(e164String: string, defaultCountryCode = '241'): PhoneNumber {
    // 1. Clean: keep digits and potentially the leading '+'
    let clean = e164String.replace(/[^\d+]/g, '')

    // 2. Handle Local Gabon Format: "077123456" -> "+241" + "77123456"
    if (clean.startsWith('0') && clean.length === 9) {
      return new PhoneNumber({
        countryCode: defaultCountryCode,
        number: clean.substring(1),
      })
    }

    // 3. Normalize: remove '+' for splitting logic
    clean = clean.replace('+', '')

    // 4. Handle International Format: starts with the country code
    if (clean.startsWith(defaultCountryCode)) {
      return new PhoneNumber({
        countryCode: defaultCountryCode,
        number: clean.substring(defaultCountryCode.length),
      })
    }

    // 5. Short-number Fallback: treat 7-8 digits as local numbers
    if (clean.length >= 7 && clean.length <= 9) {
      return new PhoneNumber({
        countryCode: defaultCountryCode,
        number: clean,
      })
    }

    throw new DomainError('errors.phone.unparseable_format')
  }

  /**
   * Validates the phone number against E.164 standards.
   * Throws localized error keys for PrimeToast consumption.
   */
  private validate(props: PhoneNumberProps): void {
    if (!props.countryCode || !props.number) {
      throw new DomainError('errors.phone.missing_fields')
    }

    const cleanCountry = props.countryCode.replace(/\D/g, '')
    const cleanNumber = props.number.replace(/\D/g, '')
    const full = cleanCountry + cleanNumber

    // E.164: must be digits only and between 7 to 15 characters total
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
   * value: The unique string representation (E.164).
   * Used for equality checks and database indexing.
   */
  get value(): string {
    return `+${this.props.countryCode}${this.props.number}`
  }

  /**
   * formatted: The human-readable version for Vue templates.
   */
  get formatted(): string {
    return `+${this.props.countryCode} ${this.props.number}`
  }

  /**
   * Equality Check: In DDD, two VOs are equal if their properties match.
   */
  public equals(other: PhoneNumber): boolean {
    return this.value === other.value
  }

  /**
   * toValue: Returns the plain serializable DTO of the phone number.
   * Consistent with the Address VO for domain-wide serialization standards.
   */
  public toValue(): PhoneNumberProps {
    return { ...this.props }
  }
}
