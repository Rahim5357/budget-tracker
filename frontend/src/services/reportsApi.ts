import type { ApiResponse } from '../types/api'
import type { TotalIncome, TotalIncomeDto } from '../types/report'
import { API_TAGS, baseApi } from './baseApi'

/** Report figures are worked out from transactions, so saving a transaction refetches them. */
const TRANSACTIONS_LIST_TAG = { type: API_TAGS.transaction, id: 'LIST' } as const

export const reportsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** GET /total-income/{months}: income from the 1st of `months - 1` months ago through today (months is 1, 3, 6 or 12). */
    getTotalIncome: build.query<TotalIncome, number>({
      query: (months) => `/total-income/${months}`,
      transformResponse: (response: ApiResponse<TotalIncomeDto>) => ({
        total: Number(response.data?.total_income ?? 0),
        averagePerMonth: Number(response.data?.average_income ?? 0),
      }),
      providesTags: [TRANSACTIONS_LIST_TAG],
    }),
  }),
})

export const { useGetTotalIncomeQuery } = reportsApi
