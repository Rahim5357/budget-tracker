import type { Transaction } from '../../../types/transaction'

const INCOME_TYPE = 'income'

export function isIncome(transaction: Pick<Transaction, 'type'>): boolean {
  return transaction.type.trim().toLowerCase() === INCOME_TYPE
}

/** Positive for income, negative for expenses, whatever sign the stored amount has. */
export function getSignedAmount(transaction: Pick<Transaction, 'type' | 'amount'>): number {
  const magnitude = Math.abs(transaction.amount)
  return isIncome(transaction) ? magnitude : -magnitude
}

/** Income minus expenses. Rounded to paise to avoid floating-point drift. */
export function getNetTotal(transactions: readonly Transaction[]): number {
  const total = transactions.reduce((sum, transaction) => sum + getSignedAmount(transaction), 0)
  return Math.round(total * 100) / 100
}
