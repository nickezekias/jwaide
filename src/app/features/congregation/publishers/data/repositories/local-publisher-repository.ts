import {
  type IPublisherRepository,
  type IPublisherFilters,
} from '@/app/features/congregation/domain/repositories/i-publisher-repository'
import { Publisher } from '@/app/features/congregation/domain/entities/publisher'
import { PublisherMapper } from '@/app/features/congregation/publishers/data/mappers/publisher-mapper'
import publishersList from '@/app/features/congregation/publishers/data/publishers.json'

export class LocalPublisherRepository implements IPublisherRepository {
  async getAll(filters?: IPublisherFilters): Promise<Publisher[]> {
    const publishers = publishersList as Publisher[]
    return publishers.map((val) => {
      return PublisherMapper.toDomain(val)
    })
  }

  async getById(id: string): Promise<Publisher | null> {
    const publishers = publishersList as Publisher[]
    const publisher = publishers.find((val) => val.id == id)
    if (publisher) return PublisherMapper.toDomain(publisher)
    else return null
  }

  async save(publisher: Publisher) {
    const pub = PublisherMapper.toPersistence(publisher)
    publishersList.push(pub)
    return await publisher
  }

  async delete(id: string): Promise<void> {
    //TODO: COMPLETE IT
  }
}
