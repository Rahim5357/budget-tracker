/** Standard envelope every backend response is wrapped in (see backend/models.py ApiResponse). */
export interface ApiResponse<T> {
  status: 'success' | 'error'
  message: string
  isError: boolean
  data: T | null
}

/** One invalid field, as returned in `data` by a 422 validation error. */
export interface ApiFieldError {
  field: string
  message: string
}
