import { downloadTextFile, toCsv } from '../../../lib/csv'
import { toIsoDate } from '../../../lib/date'
import type { Transaction } from '../../../types/transaction'
import { getSignedAmount } from './transactionAmount'

const CSV_HEADER = ['date', 'description', 'category', 'payment_method', 'type', 'amount', 'notes']

/** Downloads the given transactions as a CSV, with expenses as negative amounts. */
export function exportTransactionsCsv(transactions: readonly Transaction[]): void {
  const rows = transactions.map((transaction) => [
    transaction.date,
    transaction.description,
    transaction.category,
    transaction.paymentMethod,
    transaction.type,
    getSignedAmount(transaction),
    transaction.notes ?? '',
  ])

  downloadTextFile(`transactions-${toIsoDate(new Date())}.csv`, toCsv([CSV_HEADER, ...rows]))
}
