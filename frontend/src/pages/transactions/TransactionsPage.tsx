import { useEffect, useRef, useState } from 'react'
import { PageContainer } from '../../components/layout/PageContainer'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../constants/routes'
import { clearHistoryState, getHistoryState } from '../../router/history'
import { getApiErrorMessage } from '../../services/apiError'
import { useGetTransactionsQuery } from '../../services/transactionsApi'
import type { Transaction } from '../../types/transaction'
import { NoFilterMatchesCard } from './components/NoFilterMatchesCard'
import { NoTransactionsCard } from './components/NoTransactionsCard'
import { TransactionAddedNotice } from './components/TransactionAddedNotice'
import { TransactionFiltersBar } from './components/TransactionFiltersBar'
import { TransactionsErrorCard } from './components/TransactionsErrorCard'
import { TransactionsHeaderActions } from './components/TransactionsHeaderActions'
import { TransactionsTable } from './components/TransactionsTable'
import { TransactionsTableSkeleton } from './components/TransactionsTableSkeleton'
import { useTransactionList } from './hooks/useTransactionList'
import { exportTransactionsCsv } from './utils/exportTransactions'
import { describePeriodHeading, filterTransactions } from './utils/transactionFilters'
import { readAddedTransaction } from './utils/addedTransactionState'

const PAGE_SUBTITLE = 'Every rupee in and out'

// Stable fallback so the list hook's memos don't rerun on every render while loading.
const NO_TRANSACTIONS: readonly Transaction[] = []

export default function TransactionsPage() {
  const { data = NO_TRANSACTIONS, isLoading, isError, error, isFetching, refetch } =
    useGetTransactionsQuery()
  const list = useTransactionList(data)
  // Set when the add page sent us back here after saving.
  const [lastAdded, setLastAdded] = useState(() => readAddedTransaction(getHistoryState()))
  const noticeRef = useRef<HTMLDivElement>(null)

  const hasTransactions = data.length > 0
  const period = hasTransactions ? describePeriodHeading(list.filters) : null
  const isLastAddedHidden =
    lastAdded !== null && filterTransactions([lastAdded], list.filters).length === 0

  // Shown once: a reload or coming Back to this entry shouldn't confirm the save again.
  useEffect(() => {
    if (readAddedTransaction(getHistoryState())) clearHistoryState()
  }, [])

  // Arriving from the add page, move focus to the confirmation once the list (and so the notice) is up.
  useEffect(() => {
    if (lastAdded && hasTransactions) noticeRef.current?.focus()
  }, [lastAdded, hasTransactions])

  const renderContent = () => {
    if (isLoading) return <TransactionsTableSkeleton />

    if (isError) {
      return (
        <TransactionsErrorCard
          message={getApiErrorMessage(error)}
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      )
    }

    if (!hasTransactions) return <NoTransactionsCard />

    return (
      <>
        <TransactionFiltersBar
          filters={list.filters}
          categories={list.categories}
          onFilterChange={list.updateFilter}
        />
        {list.filtered.length > 0 ? (
          <TransactionsTable
            transactions={list.pageTransactions}
            netTotal={list.netTotal}
            range={list.range}
            page={list.page}
            pageCount={list.pageCount}
            onPageChange={list.setPage}
          />
        ) : (
          <NoFilterMatchesCard filters={list.activeFilters} onClearFilters={list.clearFilters} />
        )}
      </>
    )
  }

  return (
    <PageContainer width="wide">
      <PageHeader
        title={ROUTES.transactions.title}
        subtitle={period ? `${PAGE_SUBTITLE}, ${period}` : PAGE_SUBTITLE}
        actions={
          hasTransactions && (
            <TransactionsHeaderActions
              onExport={() => exportTransactionsCsv(list.filtered)}
              canExport={list.filtered.length > 0}
            />
          )
        }
      />
      {/*
        Always rendered so screen readers announce the notice when it appears.
        Absolute while empty, so it adds no gap but stays in the accessibility tree.
      */}
      <div role="status" className="empty:absolute">
        {lastAdded && (
          <TransactionAddedNotice
            ref={noticeRef}
            transaction={lastAdded}
            isHiddenByFilters={isLastAddedHidden}
            onClearFilters={list.clearFilters}
            onDismiss={() => setLastAdded(null)}
          />
        )}
      </div>
      {renderContent()}
    </PageContainer>
  )
}
