/**
 * Custom error class for business rule violations.
 */
export class DomainError extends Error {
  public readonly i18nKey: string

  constructor(i18nKey: string) {
    super(i18nKey)
    this.name = 'DomainError'
    this.i18nKey = i18nKey

    // Check if the V8 captureStackTrace exists on the global Error object
    if ('captureStackTrace' in Error) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ;(Error as any).captureStackTrace(this, DomainError)
    }
  }
}
