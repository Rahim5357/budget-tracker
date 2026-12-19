import type { SerializedError } from '@reduxjs/toolkit'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import type { ApiResponse } from '../types/api'

const NETWORK_ERROR_MESSAGE = 'Can’t reach the server. Check that the API is running and try again.'
const FALLBACK_ERROR_MESSAGE = 'Something went wrong. Please try again.'

function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return typeof error === 'object' && error !== null && 'status' in error
}

function hasApiMessage(data: unknown): data is Pick<ApiResponse<unknown>, 'message'> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'message' in data &&
    typeof data.message === 'string'
  )
}

/** Turns an RTK Query error into a sentence that can be shown to the person. */
export function getApiErrorMessage(error: FetchBaseQueryError | SerializedError | undefined): string {
  if (!error) return FALLBACK_ERROR_MESSAGE

  if (isFetchBaseQueryError(error)) {
    if (error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR') {
      return NETWORK_ERROR_MESSAGE
    }
    if (hasApiMessage(error.data)) return error.data.message
    return FALLBACK_ERROR_MESSAGE
  }

  return error.message ?? FALLBACK_ERROR_MESSAGE
}
