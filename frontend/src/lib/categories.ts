import type { Transaction, TransactionKind } from '../types/transaction'
import { isIncome } from './transactionKind'

/** Categories offered for each type. Ones already used in transactions are added after these. */
export const DEFAULT_CATEGORIES: Readonly<Record<TransactionKind, readonly string[]>> = {
  expense: ['Food & groceries', 'Transport', 'Shopping', 'Utilities', 'Entertainment', 'Health', 'Rent'],
  income: ['Salary', 'Freelance', 'Interest', 'Refund', 'Gift'],
}

/** Categories for a type: the defaults, then any others already used for that type, without repeats. */
export function getCategoryChoices(
  type: TransactionKind,
  transactions: readonly Transaction[],
): string[] {
  const inUse = transactions
    .filter((transaction) => isIncome(transaction) === (type === 'income'))
    .map((transaction) => transaction.category.trim())
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b))

  const seen = new Set<string>()
  return [...DEFAULT_CATEGORIES[type], ...inUse].filter((category) => {
    const key = category.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
