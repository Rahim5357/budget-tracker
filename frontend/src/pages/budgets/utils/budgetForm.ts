import type { SelectOption } from '../../../components/ui/Select'
import { parseAmount } from '../../../lib/money'
import type { Alert } from '../../../types/alert'
import type { Budget, NewBudget } from '../../../types/budget'
import { BUDGET_PERIOD_OPTIONS, BUDGET_WARNING_PERCENT } from '../constants'
import type { BudgetFormErrors, BudgetFormValues, BudgetPeriod } from '../types'

/** Same ceiling as transaction amounts: NUMERIC(12, 2). */
const MAX_LIMIT = 9_999_999_999.99

export function createEmptyBudgetForm(): BudgetFormValues {
  return {
    category: '',
    limit: '',
    period: 'monthly',
    // Empty shows "Choose an alert level"; saving without one uses BUDGET_WARNING_PERCENT
    alertPercent: '',
    rollover: true,
  }
}

/** "Weekly", "Monthly", "Quarterly" or "Yearly", for the limit field's label. */
export function getPeriodLabel(period: BudgetPeriod): string {
  return BUDGET_PERIOD_OPTIONS.find((option) => option.value === period)?.label ?? 'Monthly'
}

/** A whole percentage from 1 to 100, such as "75" or "075", or null if the text isn't one. */
export function parseAlertPercent(text: string): number | null {
  if (!/^\d{1,3}$/.test(text.trim())) return null
  const percent = Number(text)
  return percent >= 1 && percent <= 100 ? percent : null
}

/** "Alert me at" choices: exactly the saved alert levels, lowest first. */
export function getAlertOptions(alerts: readonly Alert[]): SelectOption[] {
  return [...alerts]
    .sort((a, b) => a.percent - b.percent)
    .map(({ percent }) => ({ value: String(percent), label: `${percent}% of limit` }))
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

/** The form's values as a budget to save. Call only once `validateBudgetForm` passes. */
export function toNewBudget(values: BudgetFormValues): NewBudget {
  return {
    category: values.category.trim(),
    limit: parseAmount(values.limit) ?? 0,
    period: values.period,
    alertPercent: parseAlertPercent(values.alertPercent) ?? BUDGET_WARNING_PERCENT,
    rollover: values.rollover,
  }
}

/** A saved budget with the same category (any case) and period, which the API would refuse. */
export function findDuplicateBudget(budgets: readonly Budget[], values: BudgetFormValues): Budget | undefined {
  const category = values.category.trim().toLowerCase()
  return budgets.find(
    (budget) => budget.period === values.period && budget.category.toLowerCase() === category,
  )
}

/** The message shown when a budget for that category and period exists. */
export function getDuplicateBudgetMessage(category: string, period: BudgetPeriod): string {
  return `You already have a ${getPeriodLabel(period).toLowerCase()} budget for ${category}.`
}

/** API field names (from a 422) mapped onto the form's fields. Others are left out. */
const API_FIELD_TO_FORM_FIELD: Readonly<Record<string, keyof BudgetFormErrors>> = {
  category: 'category',
  limit_amount: 'limit',
}

export function toBudgetFormErrors(apiErrors: Record<string, string>): BudgetFormErrors {
  const errors: BudgetFormErrors = {}
  for (const [apiField, message] of Object.entries(apiErrors)) {
    const field = API_FIELD_TO_FORM_FIELD[apiField]
    if (field && !errors[field]) errors[field] = message
  }
  return errors
}
