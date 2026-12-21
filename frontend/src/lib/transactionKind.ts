import type { Transaction, TransactionKind } from '../types/transaction'

const INCOME_TYPE: TransactionKind = 'income'

/** True for income. The stored type is free text, so case and spaces are ignored. */
export function isIncome(transaction: Pick<Transaction, 'type'>): boolean {
  return transaction.type.trim().toLowerCase() === INCOME_TYPE
}
