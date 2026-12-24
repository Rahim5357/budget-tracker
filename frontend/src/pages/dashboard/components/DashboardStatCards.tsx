import type { ReactNode } from 'react'
import { ArrowDownIcon, ArrowUpIcon } from '../../../components/icons'
import { Card } from '../../../components/ui/Card'
import { cn } from '../../../lib/cn'
import { formatCurrency, formatShortDate } from '../../../lib/format'
import type { BudgetStatus } from '../../budgets/types'
import { BudgetProgressBar } from '../../budgets/components/BudgetProgressBar'
import { BUDGET_WARNING_PERCENT } from '../constants'
import type { BudgetOverview, DashboardSummary } from '../types'

type Tone = 'good' | 'bad'

interface StatCardProps {
  label: string
  value: string
  detail: ReactNode
  tone?: Tone
  /** Shown between the value and the detail, such as a progress bar. */
  children?: ReactNode
}

function StatCard({ label, value, detail, tone, children }: StatCardProps) {
  return (
    <Card className="flex min-w-0 flex-col gap-1.5 p-5">
      <h2 className="text-helper text-ink-muted">{label}</h2>
      <p className="truncate font-display text-big-number font-semibold text-ink tabular-nums">{value}</p>
      {children}
      <p
        className={cn(
          'flex min-w-0 items-center gap-1 truncate text-helper',
          tone === 'good' && 'font-medium text-primary',
          tone === 'bad' && 'font-medium text-danger',
          !tone && 'text-ink-muted',
        )}
      >
        {detail}
      </p>
    </Card>
  )
}

function IncomeCard({ summary }: { summary: DashboardSummary }) {
  const { income, latestIncome, incomeCount } = summary
  let detail = 'None recorded yet'
  if (latestIncome) {
    const date = formatShortDate(latestIncome.date)
    const name = latestIncome.category.trim() || latestIncome.description
    detail = incomeCount === 1 ? `${name} credited ${date}` : `${incomeCount} credits · latest ${date}`
  }
  return <StatCard label="Income" value={formatCurrency(income)} detail={detail} />
}

/** "↓ 20% vs November": less spent is good, more is a warning. */
function SpentCard({ summary }: { summary: DashboardSummary }) {
  const { expenses, previousExpenses, previousMonthName, isCurrentMonth } = summary
  const label = isCurrentMonth ? 'Spent this month' : 'Spent'

  if (previousExpenses <= 0) {
    return <StatCard label={label} value={formatCurrency(expenses)} detail={`Nothing spent in ${previousMonthName}`} />
  }
  const change = Math.round(((expenses - previousExpenses) / previousExpenses) * 100)
  if (change === 0) {
    return <StatCard label={label} value={formatCurrency(expenses)} detail={`Same as ${previousMonthName}`} />
  }
  const Arrow = change < 0 ? ArrowDownIcon : ArrowUpIcon
  return (
    <StatCard
      label={label}
      value={formatCurrency(expenses)}
      tone={change < 0 ? 'good' : 'bad'}
      detail={
        <>
          <Arrow className="size-3.5 shrink-0" strokeWidth={2.25} />
          <span className="sr-only">{change < 0 ? 'Down' : 'Up'}</span>
          {Math.abs(change)}% vs {previousMonthName}
        </>
      }
    />
  )
}

function getOverviewStatus({ spent, limit, percent }: BudgetOverview): BudgetStatus {
  const spentPaise = Math.round(spent * 100)
  const limitPaise = Math.round(limit * 100)
  if (spentPaise > limitPaise) return 'over'
  if (spentPaise === limitPaise) return 'full'
  return percent >= BUDGET_WARNING_PERCENT ? 'near-limit' : 'on-track'
}

function BudgetRemainingCard({ budget, isBudgetsError }: { budget: BudgetOverview | null; isBudgetsError: boolean }) {
  if (isBudgetsError) return <StatCard label="Budget remaining" value="—" detail="Couldn’t load budgets" />
  if (!budget) return <StatCard label="Budget remaining" value="—" detail="No monthly budgets set" />

  const status = getOverviewStatus(budget)
  const isOver = status === 'over'
  return (
    <StatCard
      label={isOver ? 'Over budget' : 'Budget remaining'}
      value={formatCurrency(Math.abs(budget.left))}
      tone={isOver ? 'bad' : undefined}
      detail={`${Math.round(budget.percent)}% of ${formatCurrency(budget.limit)} used`}
    >
      <BudgetProgressBar percent={budget.percent} status={status} className="mt-2 mb-1" />
    </StatCard>
  )
}

function SavedCard({ summary }: { summary: DashboardSummary }) {
  const { saved, income, isCurrentMonth } = summary
  if (saved < 0) {
    return <StatCard label="Overspent" value={formatCurrency(-saved)} detail="More spent than earned" tone="bad" />
  }
  const label = isCurrentMonth ? 'Saved so far' : 'Saved'
  const detail = income > 0 ? `${Math.round((saved / income) * 100)}% of income` : 'No income recorded'
  return <StatCard label={label} value={formatCurrency(saved)} detail={detail} />
}

interface DashboardStatCardsProps {
  summary: DashboardSummary
  /** Budgets failed to load: the Budget remaining card says so. */
  isBudgetsError: boolean
}

/** The four figures across the top: income, spending, budget left and savings for the month. */
export function DashboardStatCards({ summary, isBudgetsError }: DashboardStatCardsProps) {
  return (
    <section aria-label="This month in numbers" className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
      <IncomeCard summary={summary} />
      <SpentCard summary={summary} />
      <BudgetRemainingCard budget={summary.budget} isBudgetsError={isBudgetsError} />
      <SavedCard summary={summary} />
    </section>
  )
}
