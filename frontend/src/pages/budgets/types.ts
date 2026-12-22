import type { BudgetPeriod } from '../../types/budget'

export type { BudgetPeriod }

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

/** Where a budget stands: under its alert level, at or past it, exactly at the limit, or past it. */
export type BudgetStatus = 'on-track' | 'near-limit' | 'full' | 'over'

/** A budget's spending in its current period. */
export interface BudgetProgress {
  spent: number
  /** What's left of the limit; negative once over. */
  left: number
  /** Share of the limit spent, as a percentage. Can pass 100. */
  percent: number
  status: BudgetStatus
}
