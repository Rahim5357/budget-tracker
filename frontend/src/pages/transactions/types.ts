export type TransactionTypeFilter = 'all' | 'income' | 'expense'

export interface TransactionFilters {
  search: string
  /** Empty string means every category. */
  category: string
  type: TransactionTypeFilter
  /** YYYY-MM-DD, or empty for no lower bound. */
  from: string
  /** YYYY-MM-DD, or empty for no upper bound. */
  to: string
}

export type ActiveFilterKind = 'search' | 'category' | 'type' | 'period'

export interface ActiveFilter {
  kind: ActiveFilterKind
  label: string
}
