export type TransactionFilterKind = 'search' | 'category' | 'month'

export interface ActiveFilter {
  kind: TransactionFilterKind
  label: string
}
