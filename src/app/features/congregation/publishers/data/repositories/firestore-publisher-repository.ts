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
  type IPublisherRepository as IObjRepository,
  type IPublisherFilters as IObjFilters,
} from '@/app/features/congregation/domain/repositories/i-publisher-repository'
import { Publisher as Obj } from '@/app/features/congregation/domain/entities/publisher'
import { PublisherMapper as ObjMapper } from '@/app/features/congregation/publishers/data/mappers/publisher-mapper'

export class FirestorePublisherRepository implements IObjRepository {
  private readonly collectionName = 'publishers'

  constructor(private readonly db: Firestore) {}

  async getAll(filters?: IObjFilters): Promise<Obj[]> {
    let q = collection(this.db, this.collectionName)

    // Dynamic filtering for performance-optimized queries
    if (filters?.fieldServiceGroup) {
      // @ts-expect-error - query requires specific Firestore types
      q = query(q, where('fieldServiceGroup', '==', filters.fieldServiceGroup))
    }

    const snapshot = await getDocs(q)
    return snapshot.docs.map((doc) => ObjMapper.toDomain({ id: doc.id, ...doc.data() }))
  }

  async getById(id: string): Promise<Obj | null> {
    const docRef = doc(this.db, this.collectionName, id)
    const docSnap = await getDoc(docRef)

    if (!docSnap.exists()) return null

    return ObjMapper.toDomain({ id: docSnap.id, ...docSnap.data() })
  }

  async save(publisher: Obj): Promise<Obj> {
    const raw = ObjMapper.toPersistence(publisher)
    const docRef = doc(this.db, this.collectionName, publisher.id)

    // Using setDoc with merge: true for "upsert" behavior
    await setDoc(docRef, raw, { merge: true })
    return publisher
  }

  async delete(id: string): Promise<void> {
    const docRef = doc(this.db, this.collectionName, id)
    await deleteDoc(docRef)
  }
}
