import type { SerializedError } from '@reduxjs/toolkit'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import type { ApiFieldError, ApiResponse } from '../types/api'

const NETWORK_ERROR_MESSAGE = 'Can’t reach the server. Check that the API is running and try again.'
const FALLBACK_ERROR_MESSAGE = 'Something went wrong. Please try again.'

function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return typeof error === 'object' && error !== null && 'status' in error
}

function isSerializedError(error: unknown): error is SerializedError {
  return typeof error === 'object' && error !== null && 'message' in error
}

function hasApiMessage(data: unknown): data is Pick<ApiResponse<unknown>, 'message'> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'message' in data &&
    typeof data.message === 'string'
  )
}

/**
 * Turns an RTK Query error (a FetchBaseQueryError or SerializedError, as hooks
 * return and `unwrap()` throws) into a sentence that can be shown to the person.
 */
export function getApiErrorMessage(error: unknown): string {
  if (!error) return FALLBACK_ERROR_MESSAGE

  if (isFetchBaseQueryError(error)) {
    if (error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR') {
      return NETWORK_ERROR_MESSAGE
    }
    if (hasApiMessage(error.data)) return error.data.message
    return FALLBACK_ERROR_MESSAGE
  }

  return isSerializedError(error) && error.message ? error.message : FALLBACK_ERROR_MESSAGE
}

function isApiFieldError(value: unknown): value is ApiFieldError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'field' in value &&
    typeof value.field === 'string' &&
    'message' in value &&
    typeof value.message === 'string'
  )
}

/**
 * The per-field problems from a 422 "Validation failed" response, keyed by the
 * API's field name (for example `payment_method`). Empty for any other error.
 */
export function getApiFieldErrors(error: unknown): Record<string, string> {
  if (!isFetchBaseQueryError(error) || error.status !== 422) return {}
  const body = error.data
  const data: unknown = typeof body === 'object' && body !== null && 'data' in body ? body.data : null
  if (!Array.isArray(data)) return {}

  const fieldErrors: Record<string, string> = {}
  for (const item of data) {
    if (isApiFieldError(item) && !(item.field in fieldErrors)) fieldErrors[item.field] = item.message
  }
  return fieldErrors
}
