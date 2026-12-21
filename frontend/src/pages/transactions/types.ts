import type { TransactionKind } from '../../types/transaction'

export type { TransactionKind }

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


export type RepeatFrequency = 'never' | 'daily' | 'weekly' | 'monthly' | 'yearly'

/** What the add-transaction form holds while the person types. Amount stays text until saved. */
export interface TransactionFormValues {
  type: TransactionKind
  amount: string
  /** YYYY-MM-DD. */
  date: string
  description: string
  category: string
  paymentMethod: string
  repeat: RepeatFrequency
  /** File name of the attached receipt, or empty for none. */
  receipt: string
  notes: string
}

/** Fields that show their own error message. Type is a two-way toggle, so it never needs one. */
export type TransactionFormField = Exclude<keyof TransactionFormValues, 'type'>

export type TransactionFormErrors = Partial<Record<TransactionFormField, string>>
