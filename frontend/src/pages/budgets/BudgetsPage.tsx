import { useMemo, useState } from 'react'
import { PageContainer } from '../../components/layout/PageContainer'
import { PageHeader } from '../../components/layout/PageHeader'
import type { SelectOption } from '../../components/ui/Select'
import { ROUTES } from '../../constants/routes'
import { getCategoryChoices } from '../../lib/categories'
import { todayIsoDate } from '../../lib/date'
import { formatMonthYear } from '../../lib/format'
import { getApiErrorMessage } from '../../services/apiError'
import { useGetBudgetsQuery } from '../../services/budgetsApi'
import { useGetTransactionsQuery } from '../../services/transactionsApi'
import type { Budget } from '../../types/budget'
import type { Transaction } from '../../types/transaction'
import { AddCategoryCard, BudgetCard } from './components/BudgetCard'
import { BudgetCardsSkeleton, BudgetSummarySkeleton } from './components/BudgetsLoading'
import { BudgetsErrorCard } from './components/BudgetsErrorCard'
import { BudgetSummary } from './components/BudgetSummary'
import { NoBudgetsCard } from './components/NoBudgetsCard'
import { SetBudgetCard } from './components/SetBudgetCard'
import { useBudgetForm } from './hooks/useBudgetForm'
import { getBudgetProgress, getBudgetTotals } from './utils/budgetProgress'

const NO_BUDGETS: readonly Budget[] = []
const NO_TRANSACTIONS: readonly Transaction[] = []

/** Each name once, keeping the first spelling met (so "food" doesn't sit beside "Food"). */
function uniqueIgnoringCase(names: readonly string[]): string[] {
  const seen = new Set<string>()
  return names.filter((name) => {
    const key = name.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export default function BudgetsPage() {
  const budgetsQuery = useGetBudgetsQuery()
  // Transactions give what's been spent against each budget, and the category list.
  // If they fail to load, budgets still show, with nothing spent.
  const transactionsQuery = useGetTransactionsQuery()
  const budgets = budgetsQuery.data ?? NO_BUDGETS
  const transactions = transactionsQuery.data ?? NO_TRANSACTIONS
  const isLoading = budgetsQuery.isLoading || transactionsQuery.isLoading

  const [today] = useState(todayIsoDate)
  const form = useBudgetForm(budgets)
  // Categories added from the form's menu. Once a budget uses one, it comes back with the budgets.
  const [addedCategories, setAddedCategories] = useState<readonly string[]>([])

  const progress = useMemo(
    () => budgets.map((budget) => getBudgetProgress(budget, transactions, today)),
    [budgets, transactions, today],
  )
  const totals = useMemo(() => getBudgetTotals(budgets, progress), [budgets, progress])

  const categoryOptions = useMemo<SelectOption[]>(
    () =>
      uniqueIgnoringCase([
        ...getCategoryChoices('expense', transactions),
        ...budgets.map((budget) => budget.category),
        ...addedCategories,
      ]).map((category) => ({ value: category, label: category })),
    [transactions, budgets, addedCategories],
  )

  /** Selects the named category, adding it first unless one with that name (any case) exists. */
  const addCategory = (name: string) => {
    const existing = categoryOptions.find((option) => option.value.toLowerCase() === name.toLowerCase())
    if (!existing) setAddedCategories((previous) => [...previous, name])
    form.setValue('category', existing?.value ?? name)
  }

  const renderBudgets = () => {
    if (isLoading) return <BudgetCardsSkeleton />
    if (budgetsQuery.isError) {
      return (
        <BudgetsErrorCard
          message={getApiErrorMessage(budgetsQuery.error)}
          onRetry={() => void budgetsQuery.refetch()}
          isRetrying={budgetsQuery.isFetching}
        />
      )
    }
    if (budgets.length === 0) {
      return <NoBudgetsCard onCreateBudget={form.focusCategory} onPickCategory={form.startWithCategory} />
    }
    return (
      <section aria-label="Your budgets">
        <ul className="grid gap-4 tablet:grid-cols-2 min-[1440px]:grid-cols-3">
          {budgets.map((budget, index) => (
            <li key={budget.id}>
              <BudgetCard budget={budget} progress={progress[index]} />
            </li>
          ))}
          <li>
            <AddCategoryCard onClick={form.focusCategory} />
          </li>
        </ul>
      </section>
    )
  }

  return (
    <PageContainer width="wide">
      <PageHeader title={ROUTES.budgets.title} subtitle={`Spending limits per category · ${formatMonthYear(today)}`} />

      {isLoading && <BudgetSummarySkeleton />}
      {!isLoading && budgets.length > 0 && <BudgetSummary totals={totals} />}

      <div aria-busy={isLoading} className="grid gap-5 desktop:grid-cols-[minmax(0,1fr)_22rem] desktop:items-start">
        {renderBudgets()}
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
