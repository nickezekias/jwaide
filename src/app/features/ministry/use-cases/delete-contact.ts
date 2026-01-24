// src/app/features/ministry/use-cases/delete-contact.ts

import { type IMinistryRepository } from '@/app/features/ministry/domain/repositories/i-ministry-repository'

export class DeleteContact {
  constructor(private readonly repository: IMinistryRepository) {}

  async execute(contactId: string): Promise<void> {
    if (!contactId) throw new Error('Contact ID is required for deletion')

    await this.repository.delete(contactId)
  }
}
