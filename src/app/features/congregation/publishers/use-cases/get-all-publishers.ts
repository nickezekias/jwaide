import { Publisher } from '@/app/features/congregation/domain/entities/publisher'
import {
  type IPublisherRepository,
  type IPublisherFilters,
} from '@/app/features/congregation/domain/repositories/i-publisher-repository'

export class GetAllPublishers {
  constructor(private readonly repository: IPublisherRepository) {}

  async execute(filters?: IPublisherFilters): Promise<Publisher[]> {
    const publishers = await this.repository.getAll(filters)
    return publishers
  }
}
