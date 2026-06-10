/* eslint-disable @typescript-eslint/no-explicit-any */

import { Publisher } from '@/app/features/congregation/domain/entities/publisher'
import { Timestamp } from 'firebase/firestore'

export class PublisherMapper {
  static toDomain(raw: any): Publisher {
    return new Publisher({
      id: raw.id,
      baptismDate: raw.baptismDate,
      birthDate: raw.birthDate,
      fieldServiceGroup: raw.fieldServiceGroup,
      firstName: raw.firstName,
      gender: raw.gender,
      hope: raw.hope,
      lastName: raw.lastName,
    })
  }

  static toPersistence(entity: Publisher): any {
    return {
      id: entity.id,
      baptismDate: entity.baptismDate,
      birthDate: entity.birthDate,
      fieldServiceGroup: entity.fieldServiceGroup,
      firstName: entity.firstName,
      gender: entity.gender,
      hope: entity.hope,
      lastName: entity.lastName,

      createdAt: Timestamp.fromDate(entity.createdAt),
      updatedAt: Timestamp.fromDate(new Date()), // Metadata: Stamp current write time
    }
  }
}
