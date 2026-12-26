import type { ReactNode } from 'react'
import { ArrowDownIcon, ArrowUpIcon } from '../../../components/icons'
import { Card } from '../../../components/ui/Card'
import { cn } from '../../../lib/cn'
import { formatCurrency, formatShortDate } from '../../../lib/format'
import type { DashboardIncome, DashboardSpending } from '../../../types/dashboard'
import type { BudgetStatus } from '../../budgets/types'
import { BudgetProgressBar } from '../../budgets/components/BudgetProgressBar'
import { StatCardSkeleton } from '../../reports/components/ReportSummaryCardsLoading'
import { BUDGET_WARNING_PERCENT } from '../constants'
import type { BudgetOverview, DashboardSummary, LiveFigure } from '../types'
import { formatSameDaysLastMonth } from '../utils/dashboard'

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

/** Placeholder while an API figure loads, or a Retry link if it failed. */
function LiveFigureFallback<T>({ label, index, figure }: { label: string; index: number; figure: LiveFigure<T> }) {
  if (!figure.isError) return <StatCardSkeleton index={index} announce={`Loading ${label.toLowerCase()}…`} />
  return (
    <StatCard
      label={label}
      value="—"
      detail={
        <>
          Couldn’t load ·
          <button
            type="button"
            onClick={figure.onRetry}
            disabled={figure.isRetrying}
            className="font-medium text-primary underline underline-offset-2 hover:no-underline disabled:opacity-60"
          >
            {figure.isRetrying ? 'Retrying…' : 'Retry'}
          </button>
        </>
      }
    />
  )
}

/** "Salary credited 1 Dec" for one income, "3 credits · latest 18 Dec" for more. */
function describeIncome(count: number, latest: { name: string; date: string } | null): string {
  if (!latest) return 'None recorded yet'
  const date = formatShortDate(latest.date)
  return count === 1 ? `${latest.name} credited ${date}` : `${count} credits · latest ${date}`
}

/** The current month comes from GET /dashboard/income; past months from the transactions. */
function IncomeCard({ summary, live }: { summary: DashboardSummary; live: LiveFigure<DashboardIncome> | null }) {
  if (live) {
    if (!live.data) return <LiveFigureFallback label="Income" index={0} figure={live} />
    const { total, count, latest } = live.data
    const detail = describeIncome(count, latest && { name: latest.category.trim() || 'Income', date: latest.date })
    return <StatCard label="Income" value={formatCurrency(total)} detail={detail} />
  }

  const { income, latestIncome, incomeCount } = summary
  const latest = latestIncome && {
    name: latestIncome.category.trim() || latestIncome.description,
    date: latestIncome.date,
  }
  return <StatCard label="Income" value={formatCurrency(income)} detail={describeIncome(incomeCount, latest)} />
}

interface SpentStatProps {
  label: string
  amount: number
  /** Whole-number change against `comparedWith`: negative when less was spent. */
  change: number
  /** "November", or "1–25 Nov" */
  comparedWith: string
}

/** "↓ 20% vs November": less spent is good, more is a warning. */
function SpentStat({ label, amount, change, comparedWith }: SpentStatProps) {
  if (change === 0) {
    return <StatCard label={label} value={formatCurrency(amount)} detail={`Same as ${comparedWith}`} />
  }
  const Arrow = change < 0 ? ArrowDownIcon : ArrowUpIcon
  return (
    <StatCard
      label={label}
      value={formatCurrency(amount)}
      tone={change < 0 ? 'good' : 'bad'}
      detail={
        <>
          <Arrow className="size-3.5 shrink-0" strokeWidth={2.25} />
          <span className="sr-only">{change < 0 ? 'Down' : 'Up'}</span>
          {Math.abs(change)}% vs {comparedWith}
        </>
      }
    />
  )
}

/**
 * The current month comes from GET /dashboard/spending, which compares it with the same days of
 * last month ("vs 1–25 Nov"). A past month is worked out from the transactions and compared with
 * the whole month before it.
 */
function SpentCard({ summary, live }: { summary: DashboardSummary; live: LiveFigure<DashboardSpending> | null }) {
  if (live) {
    const label = 'Spent this month'
    if (!live.data) return <LiveFigureFallback label={label} index={1} figure={live} />
    const { total, changePercent, isRaised } = live.data
    const days = formatSameDaysLastMonth(summary.to)
    if (changePercent === null) {
      return <StatCard label={label} value={formatCurrency(total)} detail={`Nothing spent ${days}`} />
    }
    const change = Math.round(changePercent) * (isRaised ? 1 : -1)
    return <SpentStat label={label} amount={total} change={change} comparedWith={days} />
  }

  const { expenses, previousExpenses, previousMonthName, isCurrentMonth } = summary
  const label = isCurrentMonth ? 'Spent this month' : 'Spent'
  if (previousExpenses <= 0) {
    return <StatCard label={label} value={formatCurrency(expenses)} detail={`Nothing spent in ${previousMonthName}`} />
  }
  const change = Math.round(((expenses - previousExpenses) / previousExpenses) * 100)
  return <SpentStat label={label} amount={expenses} change={change} comparedWith={previousMonthName} />
}

function getOverviewStatus({ spent, limit, percent }: BudgetOverview): BudgetStatus {
  const spentPaise = Math.round(spent * 100)
  const limitPaise = Math.round(limit * 100)
  if (spentPaise > limitPaise) return 'over'
  if (spentPaise === limitPaise) return 'full'
  return percent >= BUDGET_WARNING_PERCENT ? 'near-limit' : 'on-track'
}

/** From the same rows as Spending by category; null data means no monthly budgets are set. */
function BudgetRemainingCard({ figure }: { figure: LiveFigure<BudgetOverview | null> }) {
  if (figure.data === undefined) return <LiveFigureFallback label="Budget remaining" index={2} figure={figure} />
  const budget = figure.data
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

interface SavedCardProps {
  summary: DashboardSummary
  /** In the current month, saved is worked out from the same API figures the cards beside it show. */
  income: LiveFigure<DashboardIncome> | null
  spending: LiveFigure<DashboardSpending> | null
}

function SavedCard({ summary, income: liveIncome, spending: liveSpending }: SavedCardProps) {
  let { saved, income } = summary
  if (liveIncome && liveSpending) {
    if (!liveIncome.data || !liveSpending.data) {
      // The Income or Spent card beside it already offers Retry.
      if (liveIncome.isError || liveSpending.isError) {
        return <StatCard label="Saved so far" value="—" detail="Needs income and spending" />
      }
      return <StatCardSkeleton index={3} announce="Loading saved so far…" />
    }
    income = liveIncome.data.total
    saved = Math.round((income - liveSpending.data.total) * 100) / 100
  }

  if (saved < 0) {
    return <StatCard label="Overspent" value={formatCurrency(-saved)} detail="More spent than earned" tone="bad" />
  }
  const label = summary.isCurrentMonth ? 'Saved so far' : 'Saved'
  const detail = income > 0 ? `${Math.round((saved / income) * 100)}% of income` : 'No income recorded'
  return <StatCard label={label} value={formatCurrency(saved)} detail={detail} />
}

interface DashboardStatCardsProps {
  summary: DashboardSummary
  /** All monthly budgets added together, from the same rows as Spending by category. */
  budget: LiveFigure<BudgetOverview | null>
  /** From GET /dashboard/income in the current month; null for a past month. */
  income: LiveFigure<DashboardIncome> | null
  /** From GET /dashboard/spending in the current month; null for a past month. */
  spending: LiveFigure<DashboardSpending> | null
}

/** The four figures across the top: income, spending, budget left and savings for the month. */
export function DashboardStatCards({ summary, budget, income, spending }: DashboardStatCardsProps) {
  return (
    <section aria-label="This month in numbers" className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
      <IncomeCard summary={summary} live={income} />
      <SpentCard summary={summary} live={spending} />
      <BudgetRemainingCard figure={budget} />
      <SavedCard summary={summary} income={income} spending={spending} />
    </section>
  )
}
