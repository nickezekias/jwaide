// src/app/features/ministry/data/repositories/firestore-ministry-repository.ts

import {
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  query,
  where,
  Firestore,
} from 'firebase/firestore'
import {
  type IMinistryRepository,
  type IMinistryFilters,
} from '@/app/features/ministry/domain/repositories/i-ministry-repository'
import { MinistryContact } from '@/app/features/ministry/domain/entities/ministry-contact'
import { MinistryMapper } from '@/app/features/ministry/data/mappers/ministry-mapper'

export class FirestoreMinistryRepository implements IMinistryRepository {
  private readonly collectionName = 'ministry_contacts'

  constructor(private readonly db: Firestore) {}

  async getAll(filters?: IMinistryFilters): Promise<MinistryContact[]> {
    let q = collection(this.db, this.collectionName)

    // Dynamic filtering for performance-optimized queries
    if (filters?.type) {
      // @ts-expect-error - query requires specific Firestore types
      q = query(q, where('type', '==', filters.type))
    }

    const snapshot = await getDocs(q)
    return snapshot.docs.map((doc) => MinistryMapper.toDomain({ id: doc.id, ...doc.data() }))
  }

  async getById(id: string): Promise<MinistryContact | null> {
    const docRef = doc(this.db, this.collectionName, id)
    const docSnap = await getDoc(docRef)

    if (!docSnap.exists()) return null

    return MinistryMapper.toDomain({ id: docSnap.id, ...docSnap.data() })
  }

  async save(contact: MinistryContact): Promise<MinistryContact> {
    const raw = MinistryMapper.toPersistence(contact)
    const docRef = doc(this.db, this.collectionName, contact.id)

    // Using setDoc with merge: true for "upsert" behavior
    await setDoc(docRef, raw, { merge: true })
    return contact
  }

  async delete(id: string): Promise<void> {
    const docRef = doc(this.db, this.collectionName, id)
    await deleteDoc(docRef)
  }
}
