// src/app/shared/domain/errors/error-utils.ts

import { DomainError } from '@/app/shared/domain/errors/domain-error'

/**
 * Extracts a translation key or a human-readable message from any unknown error.
 * Designed to be used in Pinia stores and Vue components.
 * * @param error - The caught error object
 * @param fallbackKey - i18n key to use if the error is unrecognized
 */
export function getErrorMessage(
  error: unknown,
  fallbackKey: string = 'errors.global.unexpected',
): string {
  // 1. Handle our custom Domain Errors (highest priority)
  if (DomainError.isDomainError(error)) {
    return error.messageKey
  }

  // 2. Handle standard JavaScript Errors (e.g., from Firebase or Network)
  if (error instanceof Error) {
    // If the error message looks like an i18n key, return it, otherwise return fallback
    return error.message.includes('.') ? error.message : fallbackKey
  }

  // 3. Handle string-based throws
  if (typeof error === 'string') {
    return error
  }

  return fallbackKey
}
