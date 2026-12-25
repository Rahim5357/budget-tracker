import { useId, useMemo, useState } from 'react'
import { PlusIcon } from '../../components/icons'
import { PageContainer } from '../../components/layout/PageContainer'
import { PageHeader } from '../../components/layout/PageHeader'
import { ButtonLink } from '../../components/ui/Button'
import { ROUTES } from '../../constants/routes'
import { todayIsoDate } from '../../lib/date'
import { getApiErrorMessage } from '../../services/apiError'
import { useGetBudgetsQuery } from '../../services/budgetsApi'
import { useGetMonthlySpendingQuery } from '../../services/reportsApi'
import {
  useGetDashboardIncomeQuery,
  useGetDashboardSpendingByCategoryQuery,
  useGetDashboardSpendingQuery,
} from '../../services/dashboardApi'
import { useGetTransactionsQuery } from '../../services/transactionsApi'
import type { Budget } from '../../types/budget'
import type { Transaction } from '../../types/transaction'
import { toBudgetProgress } from '../budgets/utils/budgetProgress'
import { BudgetAlertsCard } from './components/BudgetAlertsCard'
import { CategorySpendingCard } from './components/CategorySpendingCard'
import { DashboardErrorCard } from './components/DashboardErrorCard'
import { DashboardActionsLoading, DashboardLoading, DashboardSubtitleLoading } from './components/DashboardLoading'
import { DashboardStatCards } from './components/DashboardStatCards'
import { MonthlySpendingChart } from './components/MonthlySpendingChart'
import { RecentTransactionsCard } from './components/RecentTransactionsCard'
import { CHART_MONTH_COUNT } from './constants'
import type { CategorySpendingRow, LiveFigure } from './types'
import {
  buildDashboard,
  describeBudgetLeft,
  formatDayRange,
  getMonthName,
  getMonthOptions,
  getMonthStart,
  toMonthSpending,
} from './utils/dashboard'

const NO_TRANSACTIONS: readonly Transaction[] = []
const NO_BUDGETS: readonly Budget[] = []

function getErrorStatus(error: unknown): number | null {
  if (typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number') {
    return error.status
  }
  return null
}

interface FigureQuery<T> {
  data?: T
  isError: boolean
  isFetching: boolean
  refetch: () => unknown
}

/** What a stat card needs from a Dashboard API query; null when the query isn't used. */
function toLiveFigure<T>(query: FigureQuery<T>, isUsed: boolean): LiveFigure<T> | null {
  if (!isUsed) return null
  return { data: query.data, isError: query.isError, onRetry: () => void query.refetch(), isRetrying: query.isFetching }
}

/**
 * The month at a glance, worked out in the browser from all transactions (GET /transactions)
 * and budgets (GET /budgets). Without transactions nothing can be shown; if only budgets fail,
 * the budget cards say so and the rest of the page still shows.
 *
 * In the current month, Income, Spent this month and Spending by category come from
 * GET /dashboard/income, /dashboard/spending and /dashboard/spending-by-category instead; those
 * endpoints only cover the current month, so a past month keeps the figures worked out here.
 * The Monthly spending chart likewise uses GET /monthly-spending/6 for the current month.
 * Each of those cards shows its own Retry if its call fails.
 */
export default function DashboardPage() {
  const transactionsQuery = useGetTransactionsQuery()
  const budgetsQuery = useGetBudgetsQuery()
  const transactions = transactionsQuery.data ?? NO_TRANSACTIONS
  const budgets = budgetsQuery.data ?? NO_BUDGETS
  const isLoading = transactionsQuery.isLoading || budgetsQuery.isLoading

  const [today] = useState(todayIsoDate)
  const [month, setMonth] = useState(() => getMonthStart(today))
  const monthOptions = useMemo(() => getMonthOptions(today), [today])
  const monthLabelId = useId()

  const summary = useMemo(
    () => buildDashboard(transactions, budgets, month, today),
    [transactions, budgets, month, today],
  )
  // Skipped for a past month: the API only covers the current one.
  const incomeQuery = useGetDashboardIncomeQuery(undefined, { skip: !summary.isCurrentMonth })
  const spendingQuery = useGetDashboardSpendingQuery(undefined, { skip: !summary.isCurrentMonth })
  const categoryQuery = useGetDashboardSpendingByCategoryQuery(undefined, { skip: !summary.isCurrentMonth })

  const categoryRows = useMemo<CategorySpendingRow[]>(() => {
    if (!summary.isCurrentMonth) {
      return summary.categories.map(({ budget, progress }) => ({
        id: budget.id,
        category: budget.category,
        limit: budget.limit,
        progress,
      }))
    }
    return (categoryQuery.data ?? []).map(({ id, category, spent, limit, alertPercent }) => ({
      id,
      category,
      limit,
      progress: toBudgetProgress(spent, limit, alertPercent),
    }))
  }, [summary, categoryQuery.data])

  const budgetsError = budgetsQuery.isError
    ? { onRetry: () => void budgetsQuery.refetch(), isRetrying: budgetsQuery.isFetching }
    : null

  // In the current month the card waits on its own call; a past month uses the budgets loaded above.
  const isCategoryLoading = summary.isCurrentMonth && !categoryQuery.data && !categoryQuery.isError
  let categoryError = budgetsError
  if (summary.isCurrentMonth) {
    categoryError =
      categoryQuery.isError && !categoryQuery.data
        ? { onRetry: () => void categoryQuery.refetch(), isRetrying: categoryQuery.isFetching }
        : null
  }

  // GET /monthly-spending/6: the six months up to and including this one, oldest first, ₹0 months included.
  const monthlyQuery = useGetMonthlySpendingQuery(CHART_MONTH_COUNT, { skip: !summary.isCurrentMonth })
  const chartMonths = useMemo(() => {
    if (!summary.isCurrentMonth) return summary.months
    return (monthlyQuery.data ?? []).map((row) => toMonthSpending(row.from, row.expenses, month))
  }, [summary, monthlyQuery.data, month])
  const isChartLoading = summary.isCurrentMonth && !monthlyQuery.data && !monthlyQuery.isError
  const chartError =
    summary.isCurrentMonth && monthlyQuery.isError && !monthlyQuery.data
      ? { onRetry: () => void monthlyQuery.refetch(), isRetrying: monthlyQuery.isFetching }
      : null

  const renderSubtitle = () => {
    if (isLoading) return <DashboardSubtitleLoading />
    if (transactionsQuery.isError) return undefined
    const budgetLeft = describeBudgetLeft(summary)
    return [formatDayRange(summary.from, summary.to), budgetLeft].filter(Boolean).join(' · ')
  }

  const renderActions = () => {
    if (transactionsQuery.isError) return null
    if (isLoading) return <DashboardActionsLoading />
    return (
      <>
        <ButtonLink icon={PlusIcon} to={ROUTES.addTransaction.path}>
          Add transaction
        </ButtonLink>
      </>
    )
  }

  const renderBody = () => {
    if (isLoading) return <DashboardLoading />
    if (transactionsQuery.isError) {
      return (
        <DashboardErrorCard
          message={getApiErrorMessage(transactionsQuery.error)}
          status={getErrorStatus(transactionsQuery.error)}
          onRetry={() => void transactionsQuery.refetch()}
          isRetrying={transactionsQuery.isFetching}
        />
      )
    }
    return (
      <div className="flex flex-col gap-5">
        <DashboardStatCards
          summary={summary}
          isBudgetsError={budgetsQuery.isError}
          income={toLiveFigure(incomeQuery, summary.isCurrentMonth)}
          spending={toLiveFigure(spendingQuery, summary.isCurrentMonth)}
        />

        <div className="grid gap-5 desktop:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <CategorySpendingCard categories={categoryRows} isLoading={isCategoryLoading} error={categoryError} />
          <MonthlySpendingChart
            months={chartMonths}
            monthName={summary.monthName}
            isCurrentMonth={summary.isCurrentMonth}
            isLoading={isChartLoading}
            error={chartError}
          />
        </div>

        <div className="grid gap-5 desktop:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <RecentTransactionsCard transactions={summary.recent} monthName={summary.monthName} />
          <BudgetAlertsCard alerts={summary.alerts} hasBudgets={summary.categories.length > 0} error={budgetsError} />
        </div>
      </div>
    )
  }

  return (
    <PageContainer width="wide">
      <PageHeader
        eyebrow={ROUTES.dashboard.title}
        title={`${getMonthName(month)} overview`}
        subtitle={renderSubtitle()}
        actions={renderActions()}
      />
      <div aria-busy={isLoading}>{renderBody()}</div>
    </PageContainer>
  )
}
