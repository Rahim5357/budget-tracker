import { useMemo, useState } from 'react'
import { PageContainer } from '../../components/layout/PageContainer'
import { PageHeader } from '../../components/layout/PageHeader'
import type { SelectOption } from '../../components/ui/Select'
import { ROUTES } from '../../constants/routes'
import { getCategoryChoices } from '../../lib/categories'
import { todayIsoDate } from '../../lib/date'
import { formatMonthYear } from '../../lib/format'
import { useGetTransactionsQuery } from '../../services/transactionsApi'
import type { Transaction } from '../../types/transaction'
import { BudgetCardsSkeleton, BudgetSummarySkeleton } from './components/BudgetsLoading'
import { NoBudgetsCard } from './components/NoBudgetsCard'
import { SetBudgetCard } from './components/SetBudgetCard'
import { useBudgetForm } from './hooks/useBudgetForm'

const NO_TRANSACTIONS: readonly Transaction[] = []

export default function BudgetsPage() {
  // Transactions give the category list (and, once budgets exist, what's been spent).
  // There is no budgets API yet, so once they load the page always shows the empty state.
  const { data: transactions = NO_TRANSACTIONS, isLoading } = useGetTransactionsQuery()
  const [month] = useState(() => formatMonthYear(todayIsoDate()))
  const form = useBudgetForm()
  // Categories added from the form's menu. Kept only on this page until there is an API for them.
  const [addedCategories, setAddedCategories] = useState<readonly string[]>([])

  const categoryOptions = useMemo<SelectOption[]>(
    () =>
      [...getCategoryChoices('expense', transactions), ...addedCategories].map((category) => ({
        value: category,
        label: category,
      })),
    [transactions, addedCategories],
  )

  /** Selects the named category, adding it first unless one with that name (any case) exists. */
  const addCategory = (name: string) => {
    const existing = categoryOptions.find((option) => option.value.toLowerCase() === name.toLowerCase())
    if (!existing) setAddedCategories((previous) => [...previous, name])
    form.setValue('category', existing?.value ?? name)
  }

  return (
    <PageContainer width="wide">
      <PageHeader title={ROUTES.budgets.title} subtitle={`Monthly limits per category · ${month}`} />

      {isLoading && <BudgetSummarySkeleton />}

      <div aria-busy={isLoading} className="grid gap-5 desktop:grid-cols-[minmax(0,1fr)_22rem] desktop:items-start">
        {isLoading ? (
          <BudgetCardsSkeleton />
        ) : (
          <NoBudgetsCard onCreateBudget={form.focusCategory} onPickCategory={form.startWithCategory} />
        )}
        <SetBudgetCard
          form={form}
          categoryOptions={categoryOptions}
          onAddCategory={addCategory}
          isLoading={isLoading}
        />
      </div>
    </PageContainer>
  )
}
