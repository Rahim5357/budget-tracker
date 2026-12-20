import type { SelectOption } from '../../components/ui/Select'
import type { RepeatFrequency, TransactionKind, TransactionTypeFilter } from './types'

export const CSV_EXAMPLE_URL = '/examples/transactions-example.csv'

/** Budgets warn once a category reaches this share of its limit. */
export const BUDGET_WARNING_PERCENT = 80

export const TRANSACTIONS_PAGE_SIZE = 12

export const ALL_CATEGORIES_OPTION: SelectOption = { value: '', label: 'All categories' }

export const TYPE_FILTER_OPTIONS: readonly SelectOption<TransactionTypeFilter>[] = [
  { value: 'all', label: 'All' },
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expense' },
]

export const TRANSACTION_KIND_OPTIONS: readonly SelectOption<TransactionKind>[] = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
]

export const PAYMENT_METHOD_OPTIONS: readonly SelectOption[] = [
  { value: 'UPI', label: 'UPI' },
  { value: 'Card', label: 'Card' },
  { value: 'Cash', label: 'Cash' },
  { value: 'Bank transfer', label: 'Bank transfer' },
]

export const REPEAT_OPTIONS: readonly SelectOption<RepeatFrequency>[] = [
  { value: 'never', label: 'Does not repeat' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
]

/** Category chips offered for each type. Categories already used in transactions are added after these. */
export const DEFAULT_CATEGORIES: Readonly<Record<TransactionKind, readonly string[]>> = {
  expense: ['Food & groceries', 'Transport', 'Shopping', 'Utilities', 'Entertainment', 'Health', 'Rent'],
  income: ['Salary', 'Freelance', 'Interest', 'Refund', 'Gift'],
}

/** File types the receipt picker accepts. */
export const RECEIPT_ACCEPT = 'image/*,application/pdf'

export const DESCRIPTION_MAX_LENGTH = 120
export const NOTES_MAX_LENGTH = 500
