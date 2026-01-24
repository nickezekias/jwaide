// src/app/shared/domain/entities/base-entity.ts

export interface BaseEntityProps {
  id?: string
  createdAt?: Date
  updatedAt?: Date
}

export abstract class BaseEntity {
  protected readonly _id: string
  protected readonly _createdAt: Date
  protected _updatedAt: Date

  constructor(props: BaseEntityProps) {
    // Identity logic: Use provided ID or generate a new one (DevOps best practice)
    this._id = props.id ?? crypto.randomUUID()

    // Metadata logic: Ensure the entity is never "date-less"
    this._createdAt = props.createdAt ?? new Date()
    this._updatedAt = props.updatedAt ?? new Date()
  }

  get id(): string {
    return this._id
  }
  get createdAt(): Date {
    return this._createdAt
  }
  get updatedAt(): Date {
    return this._updatedAt
  }

  /**
   * Senior Note: Every entity should know how to check for equality
   * based on its identity, not just its current property values.
   */
  public equals(other?: BaseEntity): boolean {
    if (other === null || other === undefined) return false
    if (this === other) return true
    return this._id === other._id
  }
}
