// src/app/features/ministry/ministry-factory.ts

import { db } from '@/core/firebase/config'
import { FirestoreMinistryRepository } from '@/app/features/ministry/data/repositories/firestore-ministry-repository'
import { SaveContact } from '@/app/features/ministry/use-cases/save-contact'
import { GetAllContacts } from '@/app/features/ministry/use-cases/get-all-contacts'
import { DeleteContact } from '@/app/features/ministry/use-cases/delete-contact'

/**
 * Ministry Factory (Composition Root)
 * Centralizes the instantiation of the Ministry feature's dependencies.
 */

// 1. Data Layer Implementation
const ministryRepository = new FirestoreMinistryRepository(db)

// 2. Use Case Orchestration (Singletons)
export const saveContactUseCase = new SaveContact(ministryRepository)
export const getAllContactsUseCase = new GetAllContacts(ministryRepository)
export const deleteContactUseCase = new DeleteContact(ministryRepository)
