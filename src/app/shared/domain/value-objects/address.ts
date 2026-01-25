// src/app/shared/domain/value-objects/address.ts

import { DomainError } from '@/app/shared/domain/errors/domain-error'

export interface AddressProps {
  street?: string
  /** * 'quarter' represents the local neighborhood or district.
   * Critical for regions without formal street names (e.g., Africa, SE Asia).
   */
  quarter?: string
  /**
   * 'landmark' provides visual cues (e.g., "Next to the blue pharmacy").
   * Essential for finding contacts in informal housing areas.
   */
  landmark?: string
  city: string
  province?: string
  countryCode?: string // ISO 3166-1 alpha-2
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

  private validate(props: AddressProps): void {
    if (!props.city) throw new DomainError('errors.address.city_required')
    // if (!props.countryCode) throw new DomainError('errors.address.country_required')

    // To be "reachable," we need at least one local identifier.
    const hasIdentifier = props.street || props.quarter || props.landmark
    if (!hasIdentifier) {
      throw new DomainError('errors.address.location_identifiers_missing')
    }
  }

  // --- Getters ---
  get street() {
    return this.props.street
  }
  get quarter() {
    return this.props.quarter
  }
  get landmark() {
    return this.props.landmark
  }
  get city() {
    return this.props.city
  }
  get countryCode() {
    return this.props.countryCode
  }
  get coordinates() {
    return this.props.coordinates
  }

  /**
   * Alias for quarter to satisfy UI/Business requirements
   * where 'neighborhood' is the preferred terminology.
   */
  get neighborhood(): string | undefined {
    return this.props.quarter
  }

  /**
   * Formats the address for a scannable UI list.
   * Prioritizes landmarks/quarters for localized finding.
   */
  get summary(): string {
    const detail = this.props.landmark || this.props.street || this.props.quarter
    return `${detail}, ${this.props.city}`
  }

  /**
   * Returns a plain serializable representation of the address.
   * Senior Note: This ensures the Infrastructure layer receives a clean DTO
   * without needing to know the internal structure or validation of the VO.
   */
  public toValue(): AddressProps {
    return { ...this.props }
  }
}
