export type BudgetPeriod = 'weekly' | 'monthly' | 'quarterly' | 'yearly'

/** The unit a period repeats in, for wording such as "next month". */
export type BudgetPeriodUnit = 'week' | 'month' | 'quarter' | 'year'

/** What the Set a budget form holds. The limit stays text until it is checked. */
export interface BudgetFormValues {
  category: string
  limit: string
  period: BudgetPeriod
  /** Share of the limit, as text such as "80", at which to warn. */
  alertPercent: string
  /** Carry what wasn't spent into the next period. */
  rollover: boolean
}

export type BudgetFormErrors = Partial<Record<'category' | 'limit', string>>
