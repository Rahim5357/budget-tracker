import { useCallback, useMemo, useState } from 'react'
import { getPageCount, paginate } from '../../../lib/pagination'
import type { Transaction } from '../../../types/transaction'
import { TRANSACTIONS_PAGE_SIZE } from '../constants'
import type { TransactionFilters } from '../types'
import { getNetTotal } from '../utils/transactionAmount'
import {
  createDefaultFilters,
  EMPTY_FILTERS,
  filterTransactions,
  getActiveFilters,
  getCategories,
  keepDateRangeOrdered,
} from '../utils/transactionFilters'

export type UpdateTransactionFilter = <K extends keyof TransactionFilters>(
  key: K,
  value: TransactionFilters[K],
) => void

/** Filter, total and page state for the transactions list. Filtering happens in the browser. */
export function useTransactionList(transactions: readonly Transaction[]) {
  const [filters, setFilters] = useState<TransactionFilters>(() => createDefaultFilters(new Date()))
  const [requestedPage, setRequestedPage] = useState(1)

  const updateFilter = useCallback<UpdateTransactionFilter>((key, value) => {
    setFilters((previous) => keepDateRangeOrdered({ ...previous, [key]: value }, key))
    setRequestedPage(1)
  }, [])

  const clearFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS)
    setRequestedPage(1)
  }, [])

  const categories = useMemo(() => getCategories(transactions), [transactions])
  const filtered = useMemo(() => filterTransactions(transactions, filters), [transactions, filters])
  const netTotal = useMemo(() => getNetTotal(filtered), [filtered])
  const activeFilters = useMemo(() => getActiveFilters(filters), [filters])

  const pageCount = getPageCount(filtered.length, TRANSACTIONS_PAGE_SIZE)
  // Clamp in case the list shrank (for example after a refetch) while on a later page.
  const page = Math.min(requestedPage, pageCount)
  const pageTransactions = useMemo(
    () => paginate(filtered, page, TRANSACTIONS_PAGE_SIZE),
    [filtered, page],
  )
  const firstIndex = (page - 1) * TRANSACTIONS_PAGE_SIZE

  return {
    filters,
    updateFilter,
    clearFilters,
    activeFilters,
    categories,
    filtered,
    netTotal,
    page,
    pageCount,
    setPage: setRequestedPage,
    pageTransactions,
    range: { start: firstIndex + 1, end: firstIndex + pageTransactions.length, total: filtered.length },
  }
}
