import type { SelectOption } from '../../components/ui/Select'
import { DEFAULT_CATEGORIES } from '../../lib/categories'
import type { BudgetPeriod, BudgetPeriodUnit } from './types'

/** Budgets warn once a category reaches this share of its limit, unless the person picks an alert level. */
export const BUDGET_WARNING_PERCENT = 80

export const BUDGET_PERIOD_OPTIONS: readonly SelectOption<BudgetPeriod>[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
]

export const BUDGET_PERIOD_UNITS: Readonly<Record<BudgetPeriod, BudgetPeriodUnit>> = {
  weekly: 'week',
  monthly: 'month',
  quarterly: 'quarter',
  yearly: 'year',
}

/** Quick-start chips on the empty state. Rent first, as it is usually the biggest. */
export const COMMON_BUDGET_CATEGORIES: readonly string[] = [
  'Rent',
  ...DEFAULT_CATEGORIES.expense.filter((category) => category !== 'Rent'),
]

/** How many placeholder budget cards the loading screen shows. */
export const SKELETON_BUDGET_COUNT = 6
