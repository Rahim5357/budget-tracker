import type { SelectOption } from '../../components/ui/Select'
import type { TransactionTypeFilter } from './types'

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
