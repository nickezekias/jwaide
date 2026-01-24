// src/app/shared/domain/errors/domain-error.ts

/**
 * DomainError
 * Pure business rule violation. Agnostic of UI frameworks.
 */
export class DomainError extends Error {
  public readonly messageKey: string
  public readonly timestamp: Date

  constructor(messageKey: string) {
    super(messageKey)
    this.name = 'DomainError'
    this.messageKey = messageKey
    this.timestamp = new Date()

    // Critical for 'instanceof' reliability in compiled TS
    Object.setPrototypeOf(this, DomainError.prototype)
  }

  /**
   * Type guard to safely identify DomainErrors in catch blocks.
   */
  public static isDomainError(error: unknown): error is DomainError {
    return error instanceof DomainError
  }
}
