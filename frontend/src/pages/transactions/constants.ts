import type { ActiveFilter } from './types'

export const CSV_EXAMPLE_URL = '/examples/transactions-example.csv'

/** Budgets warn once a category reaches this share of its limit. */
export const BUDGET_WARNING_PERCENT = 80

/** Filters shown applied in the "no matches" state until filtering is wired to the API. */
export const SAMPLE_ACTIVE_FILTERS: readonly ActiveFilter[] = [
  { kind: 'search', label: 'Search: “petrol”' },
  { kind: 'category', label: 'Category: Transport' },
  { kind: 'month', label: 'Nov 2026' },
]
