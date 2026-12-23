import { useMemo, useState } from 'react'
import { ArrowLeftIcon } from '../../components/icons'
import { PageContainer } from '../../components/layout/PageContainer'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../constants/routes'
import { todayIsoDate } from '../../lib/date'
import { parseAmount } from '../../lib/money'
import { navigate } from '../../router/history'
import { Link } from '../../router/Link'
import { getApiErrorMessage } from '../../services/apiError'
import { useGetCategoriesQuery } from '../../services/categoriesApi'
import { useGetTransactionsQuery } from '../../services/transactionsApi'
import type { Category } from '../../types/category'
import type { Transaction } from '../../types/transaction'
import { AfterYouSaveCard } from './components/AfterYouSaveCard'
import { ThisMonthCard } from './components/ThisMonthCard'
import { TransactionForm } from './components/TransactionForm'
import { useAddTransactionForm } from './hooks/useAddTransactionForm'
import { createAddedTransactionState } from './utils/addedTransactionState'

// Stable fallback so the form's category memo doesn't rerun on every render while loading.
const NO_TRANSACTIONS: readonly Transaction[] = []
const NO_CATEGORIES: readonly Category[] = []

export default function AddTransactionPage() {
  // Usually already cached by the list page; used for category chips and the side cards.
  const { data: transactions } = useGetTransactionsQuery()
  const [today] = useState(todayIsoDate)
  // Expense categories are exactly the saved ones (GET /categories), the same list budgets use.
  const categoriesQuery = useGetCategoriesQuery()
  const savedCategories = categoriesQuery.data ?? NO_CATEGORIES
  const expenseCategories = useMemo(() => savedCategories.map((category) => category.name), [savedCategories])

  const form = useAddTransactionForm((saved) => {
    navigate(ROUTES.transactions.path, { state: createAddedTransactionState(saved) })
  })
  const { values } = form

  return (
    <PageContainer width="medium">
      <PageHeader
        title={ROUTES.addTransaction.title}
        backLink={
          <Link
            to={ROUTES.transactions.path}
            className="inline-flex items-center gap-1.5 text-body font-medium text-primary hover:text-primary-hover focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <ArrowLeftIcon className="size-4" strokeWidth={2} />
            Back to transactions
          </Link>
        }
      />

      <div className="grid gap-5 desktop:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] desktop:items-start">
        <TransactionForm
          form={form}
          transactions={transactions ?? NO_TRANSACTIONS}
          expenseCategories={expenseCategories}
          expenseCategoriesStatus={{
            isLoading: categoriesQuery.isLoading,
            error: categoriesQuery.isError ? getApiErrorMessage(categoriesQuery.error) : null,
            onRetry: () => void categoriesQuery.refetch(),
            isRetrying: categoriesQuery.isFetching,
          }}
        />

        <aside aria-label="Summary" className="grid gap-5 tablet:grid-cols-2 tablet:items-start desktop:grid-cols-1">
          <AfterYouSaveCard
            type={values.type}
            category={values.category}
            amount={parseAmount(values.amount)}
            date={values.date}
            transactions={transactions}
          />
          <ThisMonthCard today={today} transactions={transactions} />
        </aside>
      </div>
    </PageContainer>
  )
}
