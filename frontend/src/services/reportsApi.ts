import type { ApiResponse } from '../types/api'
import type {
  BiggestSpending,
  BiggestSpendingDto,
  CategorySpending,
  MonthlySpending,
  MonthlySpendingDto,
  TotalIncome,
  TotalIncomeDto,
  TotalSpending,
  TotalSpendingDto,
  WhereMoneyWentDto,
} from '../types/report'
import { API_TAGS, baseApi } from './baseApi'

/** Report figures are worked out from transactions, so saving a transaction refetches them. */
const TRANSACTIONS_LIST_TAG = { type: API_TAGS.transaction, id: 'LIST' } as const

/** The API sends "N/A" for a month or category it has none of. */
const NOT_AVAILABLE = 'N/A'

function orNull(value: string | undefined): string | null {
  return value && value !== NOT_AVAILABLE ? value : null
}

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

    /** GET /total-spending/{months}: spending from the 1st of `months - 1` months ago through today (months is 1, 3, 6 or 12). */
    getTotalSpending: build.query<TotalSpending, number>({
      query: (months) => `/total-spending/${months}`,
      transformResponse: (response: ApiResponse<TotalSpendingDto>) => ({
        total: Number(response.data?.total_spending ?? 0),
        averagePerMonth: Number(response.data?.average_spending ?? 0),
      }),
      providesTags: [TRANSACTIONS_LIST_TAG],
    }),

    /** GET /biggest-spending/{months}: the month with the most spending in the period, its total and top category. */
    getBiggestSpending: build.query<BiggestSpending, number>({
      query: (months) => `/biggest-spending/${months}`,
      transformResponse: (response: ApiResponse<BiggestSpendingDto>) => ({
        amount: Number(response.data?.amount ?? 0),
        month: orNull(response.data?.month),
        category: orNull(response.data?.category),
      }),
      providesTags: [TRANSACTIONS_LIST_TAG],
    }),

    /**
     * GET /monthly-spending/{months}: income, expenses and savings for every month in the period
     * (every week for a one-month report), oldest first. Feeds the chart and the table.
     */
    getMonthlySpending: build.query<MonthlySpending[], number>({
      query: (months) => `/monthly-spending/${months}`,
      transformResponse: (response: ApiResponse<MonthlySpendingDto[]>) =>
        (response.data ?? []).map((row) => ({
          from: row.start_date,
          to: row.end_date,
          income: Number(row.income),
          expenses: Number(row.expenses),
          saved: Number(row.saved),
          savingsRate: row.savings_rate === null ? null : Number(row.savings_rate) * 100,
        })),
      providesTags: [TRANSACTIONS_LIST_TAG],
    }),

    /** GET /where-money-went/{months}: total spent per category in the period, biggest first. */
    getWhereMoneyWent: build.query<CategorySpending[], number>({
      query: (months) => `/where-money-went/${months}`,
      transformResponse: (response: ApiResponse<WhereMoneyWentDto[]>) =>
        (response.data ?? []).map((row) => ({ name: row.category, amount: Number(row.amount) })),
      providesTags: [TRANSACTIONS_LIST_TAG],
    }),
  }),
})

export const {
  useGetTotalIncomeQuery,
  useGetTotalSpendingQuery,
  useGetBiggestSpendingQuery,
  useGetMonthlySpendingQuery,
  useGetWhereMoneyWentQuery,
} = reportsApi
