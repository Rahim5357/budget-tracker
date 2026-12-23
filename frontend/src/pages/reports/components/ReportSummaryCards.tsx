import type { ReactNode } from 'react'
import { Card } from '../../../components/ui/Card'
import { cn } from '../../../lib/cn'
import { formatCurrency } from '../../../lib/format'
import type { BiggestSpending, TotalIncome, TotalSpending } from '../../../types/report'
import type { Report } from '../types'
import { getBiggestBucket } from '../utils/report'
import { StatCardSkeleton } from './ReportSummaryCardsLoading'

interface StatCardProps {
  label: string
  value: string
  detail: ReactNode
  /** Colours the detail line: "good" for a healthy savings rate, "bad" for spending more than earned. */
  tone?: 'good' | 'bad'
}

function StatCard({ label, value, detail, tone }: StatCardProps) {
  return (
    <Card className="flex min-w-0 flex-col gap-1.5 p-5 break-inside-avoid">
      <h2 className="text-helper text-ink-muted">{label}</h2>
      <p className="truncate font-display text-big-number font-semibold text-ink tabular-nums">{value}</p>
      <p
        className={cn(
          'truncate text-helper',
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

interface ReportSummaryCardsProps {
  report: Report
  /** Income from GET /total-income. The page shows its loading screen until the first one arrives,
   *  so here it is undefined only if the request failed. */
  totalIncome?: TotalIncome
  /** Spending from GET /total-spending; undefined only if the request failed, like totalIncome. */
  totalSpending?: TotalSpending
  /** True while total income for a newly chosen period loads: that card shows its skeleton. */
  isIncomeLoading?: boolean
  /** True while total spending for a newly chosen period loads: that card shows its skeleton. */
  isSpendingLoading?: boolean
  /**
   * Biggest month from GET /biggest-spending, for reports split into months. Not used for a
   * one-month report, which shows its biggest week from `report` instead.
   */
  biggestSpending?: BiggestSpending
  /** True while the biggest month for a newly chosen period loads: that card shows its skeleton. */
  isBiggestLoading?: boolean
}

/** "₹12,400 spent · mostly Rent", or without the category when there is none. */
function spentDetail(amount: number, category: string | null): string {
  return `${formatCurrency(amount)} spent${category ? ` · mostly ${category}` : ''}`
}

/**
 * Total saved: backend income minus backend spending for the period, and the share of
 * income that was saved. Needs both totals, and some income for the rate.
 */
function SavedCard({ totalIncome, totalSpending }: { totalIncome?: TotalIncome; totalSpending?: TotalSpending }) {
  if (!totalIncome || !totalSpending) return <StatCard label="Total saved" value="—" detail="Couldn't load" />
  if (totalIncome.total <= 0) return <StatCard label="Total saved" value="—" detail="Needs income to work out" />

  // Round to paise so float error (e.g. 0.1 + 0.2) never shows up as a stray paisa.
  const saved = Math.round((totalIncome.total - totalSpending.total) * 100) / 100
  const rate = (saved / totalIncome.total) * 100
  return saved >= 0 ? (
    <StatCard label="Total saved" value={formatCurrency(saved)} detail={`${Math.round(rate)}% savings rate`} tone="good" />
  ) : (
    <StatCard label="Overspent" value={formatCurrency(Math.abs(saved))} detail="More spent than earned" tone="bad" />
  )
}

/** The four figures across the top: income, spending, savings and the biggest month (or week). */
export function ReportSummaryCards({
  report,
  totalIncome,
  totalSpending,
  isIncomeLoading = false,
  isSpendingLoading = false,
  biggestSpending,
  isBiggestLoading = false,
}: ReportSummaryCardsProps) {
  const count = report.buckets.length
  const unit = report.bucketUnit
  const perUnit = (amount: number) => `${formatCurrency(Math.round(amount / count))} a ${unit}`
  const biggestWeek = unit === 'week' ? getBiggestBucket(report) : null
  // Total income and total spent come only from the backend. Its average is per month, so it
  // fits month buckets; a one-month report shows the total split across its weeks instead.
  const getAverageDetail = (figure: TotalIncome | TotalSpending | undefined, none: string, prefix = '') => {
    if (!figure) return "Couldn't load"
    if (figure.total <= 0) return none
    if (unit === 'month') return `${prefix}${formatCurrency(Math.round(figure.averagePerMonth))} a month`
    return `${prefix}${perUnit(figure.total)}`
  }

  return (
    <section aria-label="Totals" className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
      {isIncomeLoading ? (
        <StatCardSkeleton index={0} announce="Loading total income…" />
      ) : (
        <StatCard
          label="Total income"
          value={totalIncome ? formatCurrency(totalIncome.total) : '0.00'}
          detail={getAverageDetail(totalIncome, 'None recorded')}
        />
      )}
      {isSpendingLoading ? (
        <StatCardSkeleton index={1} announce="Loading total spent…" />
      ) : (
        <StatCard
          label="Total spent"
          value={totalSpending ? formatCurrency(totalSpending.total) : '0.00'}
          detail={getAverageDetail(totalSpending, 'Nothing spent yet', 'Avg ')}
        />
      )}
      {isIncomeLoading || isSpendingLoading ? (
        <StatCardSkeleton index={2} announce="Loading total saved…" />
      ) : (
        <SavedCard totalIncome={totalIncome} totalSpending={totalSpending} />
      )}
      {unit === 'week' ? (
        // One-month report: the biggest week, worked out in the browser.
        <StatCard
          label="Biggest week"
          value={biggestWeek ? biggestWeek.label : '—'}
          detail={biggestWeek ? spentDetail(biggestWeek.expenses, biggestWeek.topCategory) : 'Nothing spent yet'}
        />
      ) : isBiggestLoading ? (
        <StatCardSkeleton index={3} announce="Loading biggest month…" />
      ) : (
        // Reports split into months: the biggest month comes only from the backend.
        <StatCard
          label="Biggest month"
          value={biggestSpending?.month ?? '—'}
          detail={
            !biggestSpending
              ? "Couldn't load"
              : biggestSpending.month
                ? spentDetail(biggestSpending.amount, biggestSpending.category)
                : 'Nothing spent yet'
          }
        />
      )}
    </section>
  )
}
