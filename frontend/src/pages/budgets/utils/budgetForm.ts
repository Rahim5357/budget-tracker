import { parseAmount } from '../../../lib/money'
import { BUDGET_PERIOD_OPTIONS, BUDGET_WARNING_PERCENT } from '../constants'
import type { BudgetFormErrors, BudgetFormValues, BudgetPeriod } from '../types'

/** Same ceiling as transaction amounts: NUMERIC(12, 2). */
const MAX_LIMIT = 9_999_999_999.99

export function createEmptyBudgetForm(): BudgetFormValues {
  return {
    category: '',
    limit: '',
    period: 'monthly',
    alertPercent: String(BUDGET_WARNING_PERCENT),
    rollover: true,
  }
}

/** "Monthly", "Weekly" or "Yearly", for the limit field's label. */
export function getPeriodLabel(period: BudgetPeriod): string {
  return BUDGET_PERIOD_OPTIONS.find((option) => option.value === period)?.label ?? 'Monthly'
}

/** Checks the form. Returns an empty object when everything is fine. */
export function validateBudgetForm(values: BudgetFormValues): BudgetFormErrors {
  const errors: BudgetFormErrors = {}
  const limit = parseAmount(values.limit)

  if (!values.category) errors.category = 'Choose a category.'

  if (!values.limit.trim()) errors.limit = 'Enter a limit.'
  else if (limit === null) errors.limit = 'Use numbers only, with up to two decimals, like 12000.'
  else if (limit <= 0) errors.limit = 'The limit must be more than zero.'
  else if (limit > MAX_LIMIT) errors.limit = 'That limit is too large.'

  return errors
}
