import { db } from '@/core/firebase/config'

// import { LocalPublisherRepository } from '@/app/features/congregation/publishers/data/repositories/local-publisher-repository'
import { FirestorePublisherRepository } from '@/app/features/congregation/publishers/data/repositories/firestore-publisher-repository'
import { GetAllPublishers } from '@/app/features/congregation/publishers/use-cases/get-all-publishers'

const repository = new FirestorePublisherRepository(db)
export const getAllPublishersUseCase = new GetAllPublishers(repository)
