import type { ApiResponse } from '../types/api'
import type { Budget, BudgetDto, NewBudget, NewBudgetDto } from '../types/budget'
import { API_TAGS, baseApi } from './baseApi'

const BUDGETS_LIST_TAG = { type: API_TAGS.budget, id: 'LIST' } as const

function toBudget(dto: BudgetDto): Budget {
  return {
    id: dto.id,
    category: dto.category,
    limit: Number(dto.limit_amount),
    period: dto.period,
    alertPercent: dto.alert_percent,
    rollover: dto.roll_unused_amount,
  }
}

function toNewBudgetDto(budget: NewBudget): NewBudgetDto {
  return {
    category: budget.category,
    limit_amount: budget.limit,
    period: budget.period,
    alert_percent: budget.alertPercent,
    roll_unused_amount: budget.rollover,
  }
}

export const budgetsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** GET /budgets: every budget, by category. */
    getBudgets: build.query<Budget[], void>({
      query: () => '/budgets',
      transformResponse: (response: ApiResponse<BudgetDto[]>) => (response.data ?? []).map(toBudget),
      providesTags: (budgets = []) => [
        ...budgets.map(({ id }) => ({ type: API_TAGS.budget, id })),
        BUDGETS_LIST_TAG,
      ],
    }),

    /** POST /budget: saves a new budget and refetches the list. A 409 means one exists for that category and period. */
    createBudget: build.mutation<Budget, NewBudget>({
      query: (budget) => ({ url: '/budget', method: 'POST', body: toNewBudgetDto(budget) }),
      transformResponse: (response: ApiResponse<BudgetDto>) => {
        if (!response.data) throw new Error('The server did not return the saved budget.')
        return toBudget(response.data)
      },
      invalidatesTags: [BUDGETS_LIST_TAG],
    }),
  }),
})

export const { useGetBudgetsQuery, useCreateBudgetMutation } = budgetsApi
