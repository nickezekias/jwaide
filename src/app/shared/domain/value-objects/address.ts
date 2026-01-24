// src/app/shared/domain/value-objects/address.ts
import { DomainError } from '@/app/shared/domain/errors/domain-error'

export interface AddressProps {
  street?: string
  quarter?: string
  landmark?: string
  city: string
  province?: string
  countryCode: string
  coordinates?: {
    lat: number
    lng: number
  }
}

export class Address {
  private readonly props: AddressProps

  constructor(props: AddressProps) {
    this.validate(props)
    this.props = Object.freeze({ ...props })
  }

  /**
   * Domain Validation Logic
   * Throws localized keys using snake_case convention
   */
  private validate(props: AddressProps): void {
    if (!props.city) {
      throw new DomainError('errors.address.city_required')
    }

    if (!props.countryCode) {
      throw new DomainError('errors.address.country_required')
    }

    // Must have at least one specific detail to identify the location.
    const hasSpecifics = props.street || props.quarter || props.landmark
    if (!hasSpecifics) {
      throw new DomainError('errors.address.location_identifiers_missing')
    }
  }

  // --- Getters ---

  get street(): string | undefined {
    return this.props.street
  }
  get quarter(): string | undefined {
    return this.props.quarter
  }
  get landmark(): string | undefined {
    return this.props.landmark
  }
  get city(): string {
    return this.props.city
  }
  get province(): string | undefined {
    return this.props.province
  }
  get countryCode(): string {
    return this.props.countryCode
  }
  get coordinates() {
    return this.props.coordinates
  }

  /**
   * Formatted summary for scannable UI components.
   */
  get summary(): string {
    const main = this.props.street || this.props.quarter || this.props.landmark
    return `${main}, ${this.props.city}`
  }

  /**
   * Structural equality check for Value Objects.
   */
  public equals(other: Address): boolean {
    return (
      this.props.street === other.street &&
      this.props.quarter === other.quarter &&
      this.props.landmark === other.landmark &&
      this.props.city === other.city &&
      this.props.countryCode === other.countryCode
    )
  }
}
