import type { ApiResponse } from '../types/api'
import type { DashboardIncome, DashboardIncomeDto, DashboardSpending, DashboardSpendingDto } from '../types/dashboard'
import { API_TAGS, baseApi } from './baseApi'

/** Dashboard figures are worked out from transactions, so saving a transaction refetches them. */
const TRANSACTIONS_LIST_TAG = { type: API_TAGS.transaction, id: 'LIST' } as const

/** The API sends the dates in no set order, so find the newest one and its category. */
function findLatestIncome(dto: DashboardIncomeDto): DashboardIncome['latest'] {
  let latest: DashboardIncome['latest'] = null
  dto.dates.forEach((date, index) => {
    if (!latest || date > latest.date) latest = { date, category: dto.categories[index] ?? '' }
  })
  return latest
}

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** GET /dashboard/income: income from the 1st of this month through today. */
    getDashboardIncome: build.query<DashboardIncome, void>({
      query: () => '/dashboard/income',
      transformResponse: (response: ApiResponse<DashboardIncomeDto>) => {
        const dto = response.data ?? { amount: 0, categories: [], dates: [] }
        return { total: Number(dto.amount), count: dto.dates.length, latest: findLatestIncome(dto) }
      },
      providesTags: [TRANSACTIONS_LIST_TAG],
    }),

    /** GET /dashboard/spending: spending this month so far, against the same days of last month. */
    getDashboardSpending: build.query<DashboardSpending, void>({
      query: () => '/dashboard/spending',
      transformResponse: (response: ApiResponse<DashboardSpendingDto>) => ({
        total: Number(response.data?.amount ?? 0),
        changePercent: response.data?.percentage == null ? null : Number(response.data.percentage),
        isRaised: response.data?.is_raised ?? false,
      }),
      providesTags: [TRANSACTIONS_LIST_TAG],
    }),
  }),
})

export const { useGetDashboardIncomeQuery, useGetDashboardSpendingQuery } = dashboardApi
