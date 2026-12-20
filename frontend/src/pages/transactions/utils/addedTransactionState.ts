import type { Transaction } from '../../../types/transaction'

/** History state the add page leaves for the list, so it can confirm the save. */
interface AddedTransactionState {
  addedTransaction: Transaction
}

export function createAddedTransactionState(transaction: Transaction): AddedTransactionState {
  return { addedTransaction: transaction }
}

function isTransaction(value: unknown): value is Transaction {
  if (typeof value !== 'object' || value === null) return false
  return (
    'id' in value &&
    typeof value.id === 'string' &&
    'description' in value &&
    typeof value.description === 'string' &&
    'date' in value &&
    typeof value.date === 'string' &&
    'category' in value &&
    typeof value.category === 'string' &&
    'type' in value &&
    typeof value.type === 'string'
  )
}

/** The transaction just added, if the current history entry carries one. */
export function readAddedTransaction(state: unknown): Transaction | null {
  if (typeof state !== 'object' || state === null || !('addedTransaction' in state)) return null
  return isTransaction(state.addedTransaction) ? state.addedTransaction : null
}
