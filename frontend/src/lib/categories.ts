import type { Transaction, TransactionKind } from '../types/transaction'
import { isIncome } from './transactionKind'

/**
 * Built-in categories for each type. Income transactions offer these plus ones already used.
 * Expense transactions offer the saved categories (GET /categories) instead; the expense list here
 * only seeds the quick-start chips on the Budgets page.
 */
export const DEFAULT_CATEGORIES: Readonly<Record<TransactionKind, readonly string[]>> = {
  expense: ['Food & groceries', 'Transport', 'Shopping', 'Utilities', 'Entertainment', 'Health', 'Rent'],
  income: ['Salary', 'Freelance', 'Interest', 'Refund', 'Gift'],
}

/**
 * Categories for a type. Expense: exactly the saved categories. Income: the defaults, then any
 * others already used for income, without repeats.
 */
export function getCategoryChoices(
  type: TransactionKind,
  transactions: readonly Transaction[],
  savedCategories: readonly string[],
): string[] {
  if (type === 'expense') return [...savedCategories]

  const inUse = transactions
    .filter(isIncome)
    .map((transaction) => transaction.category.trim())
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b))

  const seen = new Set<string>()
  return [...DEFAULT_CATEGORIES.income, ...inUse].filter((category) => {
    const key = category.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
