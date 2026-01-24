// src/app/features/ministry/domain/repositories/i-ministry-repository.ts

import { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'

export interface IMinistryFilters {
  neighborhood?: string
  // Accessing the type union directly from the Entity class
  type?: (typeof MinistryContact.TYPES)[keyof typeof MinistryContact.TYPES]
  priority?: number
}

export interface IMinistryRepository {
  /**
   * One-time fetch of all contacts.
   * Client-side grouping will be performed on the resulting array.
   */
  getAll(filters?: IMinistryFilters): Promise<MinistryContact[]>

  getById(id: string): Promise<MinistryContact | null>

  /**
   * Atomic operation to create or update a contact.
   */
  save(contact: MinistryContact): Promise<MinistryContact>

  /**
   * Removes the document from Firestore.
   */
  delete(id: string): Promise<void>
}
