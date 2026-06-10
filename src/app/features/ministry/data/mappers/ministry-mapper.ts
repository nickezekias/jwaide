/* eslint-disable @typescript-eslint/no-explicit-any */
import { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'
import { Address } from '@/app/shared/domain/value-objects/address'
import { PhoneNumber } from '@/app/shared/domain/value-objects/phone-number'
import { Timestamp } from 'firebase/firestore'

/**
 * MinistryMapper
 * * Bridges the gap between Firestore's flat/Timestamp-based structure
 * and our rich, validated Domain Entities.
 */
export class MinistryMapper {
  /**
   * Transforms raw Firestore document data into a MinistryContact Entity.
   * Handles "Reconstitution" (loading existing data).
   */
  static toDomain(raw: any): MinistryContact {
    // 1. Reconstitute Address VO
    const address = new Address({
      street: raw.address?.street ?? '',
      quarter: raw.address?.quarter ?? '',
      landmark: raw.address?.landmark ?? undefined, // Convert null back to undefined for the Domain
      city: raw.address?.city ?? '',
      countryCode: raw.address?.countryCode ?? '',
      coordinates: raw.address?.coordinates ?? undefined,
    })

    // 2. Map the phones array
    const phones = Array.isArray(raw.phones)
      ? raw.phones.map(
          (p: any) =>
            new PhoneNumber({
              countryCode: p.countryCode,
              number: p.number,
            }),
        )
      : []

    // 3. Construct Entity
    // We pass undefined for missing dates so BaseEntity can generate them if needed.
    return new MinistryContact({
      id: raw.id,
      name: raw.name ?? '',
      gender: raw.gender ?? undefined,
      age: raw.age ?? undefined,
      type: raw.type,
      priority: typeof raw.priority === 'number' ? raw.priority : 3,
      notes: raw.notes ?? undefined,
      address,
      phones,
      createdAt: raw.createdAt instanceof Timestamp ? raw.createdAt.toDate() : undefined,
      updatedAt: raw.updatedAt instanceof Timestamp ? raw.updatedAt.toDate() : undefined,
    })
  }

  /**
   * Transforms a Domain Entity into a plain object for Firestore.
   * Strictly avoids 'undefined' to prevent Firestore SDK crashes.
   */
  static toPersistence(entity: MinistryContact): any {
    // We interact with the Entity and its VOs directly (Respecting Law of Demeter via delegation)
    const addressVal = entity.address.toValue()

    return {
      id: entity.id,
      name: entity.name,
      type: entity.type,
      priority: entity.priority,

      // Explicitly nullify optional fields for Firestore query consistency
      gender: entity.gender ?? null,
      age: entity.age ?? null,
      notes: entity.notes && entity.notes.trim() !== '' ? entity.notes : null,

      // Address Mapping (Delegated to toValue() result)
      address: {
        street: addressVal.street,
        quarter: addressVal.quarter ?? null,
        city: addressVal.city,
        countryCode: addressVal.countryCode ?? null,
        landmark: addressVal.landmark ?? null,
        coordinates: addressVal.coordinates ?? null,
      },

      // Array Mapping
      phones: entity.phones.map((phone) => {
        const p = phone.toValue()
        return {
          countryCode: p.countryCode,
          number: p.number,
        }
      }),

      // Infrastructure Types: JS Date -> Firestore Timestamp
      createdAt: Timestamp.fromDate(entity.createdAt),
      updatedAt: Timestamp.fromDate(new Date()), // Metadata: Stamp current write time
    }
  }
}
