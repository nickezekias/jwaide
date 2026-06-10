import { Publisher } from '@/app/features/congregation/domain/entities/publisher'

export interface IPublisherFilters {
  fieldServiceGroup?: string
  firstName?: string
  lastName?: string
}

export interface IPublisherRepository {
  getAll(filter?: IPublisherFilters): Promise<Publisher[]>
  getById(id: string): Promise<Publisher | null>
  save(publisher: Publisher): Promise<Publisher>
  delete(id: string): Promise<void>
}
