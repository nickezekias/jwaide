/* eslint-disable @typescript-eslint/no-explicit-any */
// src/app/features/ministry/data/mappers/ministry-mapper.ts

import { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'
import { Address } from '@/app/shared/domain/value-objects/address'
import { PhoneNumber, type PhoneNumberProps } from '@/app/shared/domain/value-objects/phone-number'
import { Timestamp } from 'firebase/firestore'

/**
 * MinistryMapper
 * * In Clean Architecture, the Mapper lives in the Data layer. It prevents
 * Infrastructure concerns (like Firestore's 'Timestamp' or raw JSON)
 * from leaking into our pure Domain business logic.
 */
export class MinistryMapper {
  /**
   * Transforms raw Firestore document data into a MinistryContact Entity.
   * * @param raw - The plain object returned from Firestore.
   * @returns A fully validated MinistryContact Entity.
   */
  static toDomain(raw: any): MinistryContact {
    // 1. Reconstitute the Address Value Object
    // We use optional chaining and fallbacks to ensure the constructor doesn't fail
    const address = new Address({
      street: raw.address?.street || '',
      quarter: raw.address?.quarter || '', // Mapping the main DB attribute
      landmark: raw.address?.landmark || '',
      city: raw.address?.city || 'Port-Gentil', // Defaulting based on local context
      countryCode: raw.address?.countryCode || 'GA',
      coordinates: raw.address?.coordinates,
    })

    // 2. Map the phones array
    // Firestore stores: [{ countryCode: '241', number: '77...' }]
    // Domain expects: PhoneNumber[]
    const phones = Array.isArray(raw.phones)
      ? raw.phones.map((p: PhoneNumberProps) => new PhoneNumber(p))
      : []

    // 3. Return the rich Entity
    return new MinistryContact({
      id: raw.id,
      name: raw.name || '',
      gender: raw.gender,
      age: raw.age,
      type: raw.type,
      priority: typeof raw.priority === 'number' ? raw.priority : 3,
      notes: raw.notes || '',
      address,
      phones,
      /** * Senior Fix: Hydration via BaseEntity constructor.
       * We pass 'undefined' if the timestamp is missing so the BaseEntity
       * can use its '?? new Date()' logic. This keeps the Domain in control.
       */
      createdAt: raw.createdAt instanceof Timestamp ? raw.createdAt.toDate() : undefined,
      updatedAt: raw.updatedAt instanceof Timestamp ? raw.updatedAt.toDate() : undefined,
    })
  }

  /**
   * Transforms a Domain Entity back into a plain object for Firestore storage.
   * * @param entity - The MinistryContact instance to persist.
   * @returns A clean object compatible with Firestore.
   */
  static toPersistence(entity: MinistryContact): any {
    const address = entity.address.toValue()

    return {
      id: entity.id,
      name: entity.name,
      type: entity.type,
      priority: entity.priority,
      // Explicit handling for Firestore for undefined objects
      gender: entity.gender ?? null,
      age: entity.age ?? null,
      // if notes is empty string, store as null
      notes: entity.notes && entity.notes.trim() !== '' ? entity.notes : null,

      // Map Value Objects using their pure toValue()
      address: {
        street: address.street,
        quarter: address.quarter,
        city: address.city,
        landmark: address.landmark ?? null,
        countryCode: address.countryCode,
        coordinates: address.coordinates ?? null,
      },
      // Map Arrays
      phones: entity.phones.map((p) => {
        const val = p.toValue()
        return {
          countryCode: val.countryCode,
          number: val.number,
        }
      }),

      createdAt: Timestamp.fromDate(entity.createdAt),
      updatedAt: Timestamp.fromDate(new Date()), // Always stamp the write time
    }
  }
}
