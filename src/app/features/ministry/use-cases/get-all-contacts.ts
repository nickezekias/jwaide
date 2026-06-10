// src/app/features/ministry/use-cases/get-all-contacts.ts

import { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'
import {
  type IMinistryRepository,
  type IMinistryFilters,
} from '@/app/features/ministry/domain/repositories/i-ministry-repository'

/**
 * GetAllContacts Use Case
 * Retrieves a list of contacts, potentially filtered by neighborhood or type.
 */
export class GetAllContacts {
  constructor(private readonly repository: IMinistryRepository) {}

  async execute(filters?: IMinistryFilters): Promise<MinistryContact[]> {
    const contacts = await this.repository.getAll(filters)

    /**
     * Senior Optimization: We can sort the data here by priority
     * so the UI doesn't have to compute sorting on every render.
     */
    return contacts.sort((a, b) => b.priority - a.priority)
  }
}
