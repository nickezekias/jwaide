// src/app/features/ministry/use-cases/save-contact.ts

import { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'
import { type IMinistryRepository } from '@/app/features/ministry/domain/repositories/i-ministry-repository'

/**
 * SaveContact Use Case
 * Coordinates the persistence of a MinistryContact.
 */
export class SaveContact {
  constructor(private readonly repository: IMinistryRepository) {}

  /**
   * Executes the save operation.
   * Logic like 'last modified' updates or cross-feature notifications belongs here.
   */
  async execute(contact: MinistryContact): Promise<MinistryContact> {
    // Business Rule: We might want to refresh the updatedAt timestamp before saving
    // Since our entity is immutable, we'd theoretically create a new instance here
    // if we wanted to enforce a server-side timestamp update.

    return await this.repository.save(contact)

    // Google-grade tip: You could trigger a Sync event here for offline-first support
    console.log(`[Use Case] Contact ${contact.id} saved successfully.`)
  }
}
