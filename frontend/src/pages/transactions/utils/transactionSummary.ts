import type { Transaction } from '../../../types/transaction'
import type { TransactionKind } from '../types'
import { isIncome } from '../../../lib/transactionKind'

/** "YYYY-MM" of a YYYY-MM-DD date. */
function monthOf(isoDate: string): string {
  return isoDate.slice(0, 7)
}

function roundToPaise(amount: number): number {
  return Math.round(amount * 100) / 100
}

/** Total of one type (expense or income) in the month that contains `isoDate`. */
export function getMonthTotal(
  transactions: readonly Transaction[],
  type: TransactionKind,
  isoDate: string,
): number {
  const month = monthOf(isoDate)
  const total = transactions
    .filter((transaction) => monthOf(transaction.date) === month)
    .filter((transaction) => isIncome(transaction) === (type === 'income'))
    .reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0)
  return roundToPaise(total)
}

/** Total of one type in one category (matched without regard to case) in the month of `isoDate`. */
export function getCategoryMonthTotal(
  transactions: readonly Transaction[],
  type: TransactionKind,
  category: string,
  isoDate: string,
): number {
  const key = category.trim().toLowerCase()
  return getMonthTotal(
    transactions.filter((transaction) => transaction.category.trim().toLowerCase() === key),
    type,
    isoDate,
  )
}
