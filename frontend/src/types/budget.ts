/** How often a budget's limit resets. */
export type BudgetPeriod = 'weekly' | 'monthly' | 'quarterly' | 'yearly'

/** A budget exactly as the API sends it (snake_case). */
export interface BudgetDto {
  id: string
  category: string
  limit_amount: number
  period: BudgetPeriod
  /** Whole percentage of the limit, 1 to 100, at which to warn. */
  alert_percent: number
  roll_unused_amount: boolean
}

/** A budget as the frontend uses it. */
export interface Budget {
  id: string
  category: string
  limit: number
  period: BudgetPeriod
  /** Whole percentage of the limit, 1 to 100, at which to warn. */
  alertPercent: number
  /** Carry what wasn't spent into the next period. */
  rollover: boolean
}

/** Body of POST /budget: a budget before the server gives it an id. */
export type NewBudgetDto = Omit<BudgetDto, 'id'>

/** A budget the person is adding, before it has an id. */
export type NewBudget = Omit<Budget, 'id'>
