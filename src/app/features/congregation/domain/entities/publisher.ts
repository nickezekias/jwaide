import { DomainError } from '@/app/shared/domain/errors/domain-error'
import { BaseEntity, type BaseEntityProps } from '@/app/shared/domain/entities/base-entity'

export interface PublisherProps extends BaseEntityProps {
  baptismDate: string
  birthDate: string
  fieldServiceGroup: string
  firstName: string
  gender: string
  hope: string
  lastName: string
}

export class Publisher extends BaseEntity {
  private readonly props: PublisherProps

  constructor(props: PublisherProps) {
    super(props)
    this.validate(props)
    this.props = Object.freeze({
      ...props,
    })
  }

  private validate(props: PublisherProps): void {
    if (
      // !props.baptismDate || // removed because of unbaptized publishers not having a baptism date yet
      !props.birthDate ||
      !props.fieldServiceGroup ||
      !props.lastName ||
      !props.firstName ||
      !props.gender ||
      !props.hope
    ) {
      throw new DomainError('errors.validation.invalidDomain')
    }
  }

  //TODO: add getters for class props
  get baptismDate(): string {
    return this.props.baptismDate
  }

  get birthDate(): string {
    return this.props.birthDate
  }

  get fieldServiceGroup(): string {
    return this.props.fieldServiceGroup
  }

  get firstName(): string {
    return this.props.firstName
  }

  get gender(): string {
    return this.props.gender
  }

  get hope(): string {
    return this.props.hope
  }

  get lastName(): string {
    return this.props.lastName
  }
}
