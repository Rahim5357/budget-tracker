import { getMonthRange, isWholeMonth } from '../../../lib/date'
import { capitalize, formatDate, formatMonthYear } from '../../../lib/format'
import type { Transaction } from '../../../types/transaction'
import type { ActiveFilter, TransactionFilters } from '../types'
import { isIncome } from '../../../lib/transactionKind'

export const EMPTY_FILTERS: TransactionFilters = {
  search: '',
  category: '',
  type: 'all',
  from: '',
  to: '',
}

/** Opens on the current month, like the design. */
export function createDefaultFilters(today: Date): TransactionFilters {
  return { ...EMPTY_FILTERS, ...getMonthRange(today) }
}

/**
 * Keeps From on or before To. Picking a From after To moves To to the same day,
 * and the other way round, so the range never becomes empty by accident.
 */
export function keepDateRangeOrdered(
  filters: TransactionFilters,
  changed: keyof TransactionFilters,
): TransactionFilters {
  const { from, to } = filters
  if (!from || !to || from <= to) return filters
  return changed === 'from' ? { ...filters, to: from } : { ...filters, from: to }
}

function matchesSearch(transaction: Transaction, search: string): boolean {
  const needle = search.trim().toLowerCase()
  if (!needle) return true
  return [transaction.description, transaction.notes ?? ''].some((text) =>
    text.toLowerCase().includes(needle),
  )
}

function matchesType(transaction: Transaction, type: TransactionFilters['type']): boolean {
  if (type === 'all') return true
  return isIncome(transaction) === (type === 'income')
}

export function filterTransactions(
  transactions: readonly Transaction[],
  filters: TransactionFilters,
): Transaction[] {
  return transactions.filter(
    (transaction) =>
      matchesSearch(transaction, filters.search) &&
      (!filters.category || transaction.category === filters.category) &&
      matchesType(transaction, filters.type) &&
      // YYYY-MM-DD strings sort the same way as the dates they hold.
      (!filters.from || transaction.date >= filters.from) &&
      (!filters.to || transaction.date <= filters.to),
  )
}

/** Every category in use, alphabetically. */
export function getCategories(transactions: readonly Transaction[]): string[] {
  return [...new Set(transactions.map((transaction) => transaction.category))].sort((a, b) =>
    a.localeCompare(b),
  )
}

/** "December 2026", "1 Dec 2026 – 15 Dec 2026", "from 1 Dec 2026", or null for all time. */
export function describePeriod({ from, to }: Pick<TransactionFilters, 'from' | 'to'>): string | null {
  if (from && to) {
    return isWholeMonth({ from, to })
      ? formatMonthYear(from)
      : `${formatDate(from)} – ${formatDate(to)}`
  }
  if (from) return `from ${formatDate(from)}`
  if (to) return `until ${formatDate(to)}`
  return null
}

/**
 * Short period for the page subtitle: the month name whenever From and To fall in
 * the same month ("December 2026" for 1–19 Dec), otherwise the exact range.
 */
export function describePeriodHeading(filters: Pick<TransactionFilters, 'from' | 'to'>): string | null {
  const { from, to } = filters
  if (from && to && from.slice(0, 7) === to.slice(0, 7)) return formatMonthYear(from)
  return describePeriod(filters)
}

/** The filters in use, as short labels for chips. */
export function getActiveFilters(filters: TransactionFilters): ActiveFilter[] {
  const active: ActiveFilter[] = []
  const search = filters.search.trim()
  const period = describePeriod(filters)

  if (search) active.push({ kind: 'search', label: `Search: “${search}”` })
  if (filters.category) active.push({ kind: 'category', label: `Category: ${filters.category}` })
  if (filters.type !== 'all') active.push({ kind: 'type', label: `Type: ${capitalize(filters.type)}` })
  if (period) active.push({ kind: 'period', label: capitalize(period) })

  return active
}
