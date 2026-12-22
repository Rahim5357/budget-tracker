import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { API_BASE_URL } from '../config/env'

export const API_TAGS = {
  transaction: 'Transaction',
  budget: 'Budget',
  category: 'Category',
  alert: 'Alert',
} as const

/**
 * The single RTK Query API slice for the backend.
 * Feature endpoints are added with `baseApi.injectEndpoints`, so each one
 * ships in the code-split chunk of the page that uses it.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: API_BASE_URL }),
  tagTypes: Object.values(API_TAGS),
  endpoints: () => ({}),
})
