import { useMemo, useState } from 'react'
import { PageContainer } from '../../components/layout/PageContainer'
import { PageHeader } from '../../components/layout/PageHeader'
import type { SelectOption } from '../../components/ui/Select'
import { useToast } from '../../components/ui/toast'
import { ROUTES } from '../../constants/routes'
import { todayIsoDate } from '../../lib/date'
import { formatMonthYear } from '../../lib/format'
import { useCreateAlertMutation, useGetAlertsQuery } from '../../services/alertsApi'
import { getApiErrorMessage } from '../../services/apiError'
import { useGetBudgetsQuery } from '../../services/budgetsApi'
import { useCreateCategoryMutation, useGetCategoriesQuery } from '../../services/categoriesApi'
import { useGetTransactionsQuery } from '../../services/transactionsApi'
import type { Alert } from '../../types/alert'
import type { Budget } from '../../types/budget'
import type { Category } from '../../types/category'
import type { Transaction } from '../../types/transaction'
import { AddCategoryCard, BudgetCard } from './components/BudgetCard'
import { BudgetCardsSkeleton, BudgetSummarySkeleton } from './components/BudgetsLoading'
import { BudgetsErrorCard } from './components/BudgetsErrorCard'
import { BudgetSummary } from './components/BudgetSummary'
import { NoBudgetsCard } from './components/NoBudgetsCard'
import { SetBudgetCard } from './components/SetBudgetCard'
import { useBudgetForm } from './hooks/useBudgetForm'
import { getAlertOptions } from './utils/budgetForm'
import { getBudgetProgress, getBudgetTotals } from './utils/budgetProgress'

const NO_BUDGETS: readonly Budget[] = []
const NO_TRANSACTIONS: readonly Transaction[] = []
const NO_CATEGORIES: readonly Category[] = []
const NO_ALERTS: readonly Alert[] = []
const CONFLICT_STATUS = 409

function isConflict(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'status' in error && error.status === CONFLICT_STATUS
}

export default function BudgetsPage() {
  const budgetsQuery = useGetBudgetsQuery()
  // Transactions give what's been spent against each budget.
  // If they fail to load, budgets still show, with nothing spent.
  const transactionsQuery = useGetTransactionsQuery()
  const budgets = budgetsQuery.data ?? NO_BUDGETS
  const transactions = transactionsQuery.data ?? NO_TRANSACTIONS
  const isLoading = budgetsQuery.isLoading || transactionsQuery.isLoading

  const [today] = useState(todayIsoDate)
  const form = useBudgetForm(budgets)
  // The Category menu lists exactly the saved categories (GET /categories), oldest first.
  const categoriesQuery = useGetCategoriesQuery()
  const savedCategories = categoriesQuery.data ?? NO_CATEGORIES
  const [createCategory] = useCreateCategoryMutation()
  // The "Alert me at" menu lists exactly the saved alert levels (GET /alerts), lowest first.
  const alertsQuery = useGetAlertsQuery()
  const savedAlerts = alertsQuery.data ?? NO_ALERTS
  const [createAlert] = useCreateAlertMutation()
  const { showToast } = useToast()

  const progress = useMemo(
    () => budgets.map((budget) => getBudgetProgress(budget, transactions, today)),
    [budgets, transactions, today],
  )
  const totals = useMemo(() => getBudgetTotals(budgets, progress), [budgets, progress])

  const categoryOptions = useMemo<SelectOption[]>(
    () => savedCategories.map((category) => ({ value: category.name, label: category.name })),
    [savedCategories],
  )

  /**
   * Selects the named category, saving it first (POST /category) unless one with that name (any case)
   * is already saved. Resolves to whether a category ended up selected.
   */
  const addCategory = async (name: string): Promise<boolean> => {
    const existing = categoryOptions.find((option) => option.value.toLowerCase() === name.toLowerCase())
    if (existing) {
      form.setValue('category', existing.value)
      return true
    }
    try {
      const saved = await createCategory({ name }).unwrap()
      form.setValue('category', saved.name)
      showToast({ tone: 'success', title: 'Category added.', message: `“${saved.name}” is ready to budget.` })
      return true
    } catch (error) {
      // Saved meanwhile (another tab): it's on the server, so reload the list and pick it.
      if (isConflict(error)) {
        const { data = [] } = await categoriesQuery.refetch()
        const match = data.find((category) => category.name.toLowerCase() === name.toLowerCase())
        const existingName = match?.name ?? name
        form.setValue('category', existingName)
        showToast({ tone: 'success', title: 'Category already exists.', message: `Selected “${existingName}”.` })
        return true
      }
      showToast({ tone: 'error', title: `Couldn’t add “${name}”.`, message: getApiErrorMessage(error) })
      return false
    }
  }

  const alertOptions = useMemo(() => getAlertOptions(savedAlerts), [savedAlerts])

  /** Selects the alert level, saving it first (POST /alert) unless that level is already saved. */
  const addAlert = async (percent: number) => {
    const value = String(percent)
    if (savedAlerts.some((alert) => alert.percent === percent)) {
      form.setValue('alertPercent', value)
      return
    }
    try {
      await createAlert({ percent }).unwrap()
      form.setValue('alertPercent', value)
      showToast({ tone: 'success', title: 'Alert level added.', message: `We’ll warn you at ${percent}% of the limit.` })
    } catch (error) {
      // Saved meanwhile (another tab): it's on the server, so reload the list and pick it.
      if (isConflict(error)) {
        await alertsQuery.refetch()
        form.setValue('alertPercent', value)
        showToast({ tone: 'success', title: 'Alert level already exists.', message: `Selected ${percent}%.` })
        return
      }
      showToast({ tone: 'error', title: `Couldn’t add ${percent}%.`, message: getApiErrorMessage(error) })
    }
  }

  /** A quick-start chip: save the category if needed, then go straight to the limit. */
  const pickCategory = async (name: string) => {
    if (await addCategory(name)) form.focusLimit()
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
      return <NoBudgetsCard onCreateBudget={form.focusCategory} onPickCategory={(name) => void pickCategory(name)} />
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
          onAddCategory={(name) => void addCategory(name)}
          categoriesError={categoriesQuery.isError ? getApiErrorMessage(categoriesQuery.error) : null}
          alertOptions={alertOptions}
          onAddAlert={(percent) => void addAlert(percent)}
          alertsError={alertsQuery.isError ? getApiErrorMessage(alertsQuery.error) : null}
          isLoading={isLoading || categoriesQuery.isLoading || alertsQuery.isLoading}
        />
      </div>
    </PageContainer>
  )
}
