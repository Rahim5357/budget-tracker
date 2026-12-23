import type { ReactNode } from 'react'
import { Card } from '../../../components/ui/Card'
import { cn } from '../../../lib/cn'
import { formatCurrency } from '../../../lib/format'
import type { TotalIncome } from '../../../types/report'
import type { Report } from '../types'
import { getBiggestBucket } from '../utils/report'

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
}

/** The four figures across the top: income, spending, savings and the biggest month (or week). */
export function ReportSummaryCards({ report, totalIncome }: ReportSummaryCardsProps) {
  const count = report.buckets.length
  const unit = report.bucketUnit
  const perUnit = (amount: number) => `${formatCurrency(Math.round(amount / count))} a ${unit}`
  const biggest = getBiggestBucket(report)
  const hasIncome = report.income > 0
  const rate = report.savingsRate
  // Total income comes only from the backend. The average is per month, so it fits month
  // buckets; a one-month report shows the total split across its weeks instead.
  const getIncomeDetail = () => {
    if (!totalIncome) return "Couldn't load"
    if (totalIncome.total <= 0) return 'None recorded'
    if (unit === 'month') return `${formatCurrency(Math.round(totalIncome.averagePerMonth))} a month`
    return perUnit(totalIncome.total)
  }

  return (
    <section aria-label="Totals" className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
      <StatCard
        label="Total income"
        value={totalIncome ? formatCurrency(totalIncome.total) : '0.00'}
        detail={getIncomeDetail()}
      />
      <StatCard label="Total spent" value={formatCurrency(report.expenses)} detail={`Avg ${perUnit(report.expenses)}`} />
      {hasIncome && rate !== null ? (
        <StatCard
          label={report.saved >= 0 ? 'Total saved' : 'Overspent'}
          value={formatCurrency(Math.abs(report.saved))}
          detail={report.saved >= 0 ? `${Math.round(rate)}% savings rate` : 'More spent than earned'}
          tone={report.saved >= 0 ? 'good' : 'bad'}
        />
      ) : (
        <StatCard label="Total saved" value="—" detail="Needs income to work out" />
      )}
      <StatCard
        label={unit === 'week' ? 'Biggest week' : 'Biggest month'}
        value={biggest ? (unit === 'week' ? biggest.label : biggest.label.split(' ')[0]) : '—'}
        detail={
          biggest
            ? `${formatCurrency(biggest.expenses)} spent${biggest.topCategory ? ` · mostly ${biggest.topCategory}` : ''}`
            : 'Nothing spent yet'
        }
      />
    </section>
  )
}
