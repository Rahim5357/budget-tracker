import { Card } from '../../../components/ui/Card'
import { cn } from '../../../lib/cn'
import { formatCurrency } from '../../../lib/format'
import type { MonthSpending } from '../types'
import { formatChartAmount } from '../utils/dashboard'

interface MonthlySpendingChartProps {
  months: readonly MonthSpending[]
  /** "December" */
  monthName: string
  isCurrentMonth: boolean
}

/** Height of a bar as a share of the tallest one. A value above zero always shows a sliver. */
function barHeight(value: number, max: number): string {
  if (value <= 0 || max <= 0) return '0%'
  return `${Math.max((value / max) * 100, 2)}%`
}

/** Spending in each of the last six months, with the chosen month picked out. */
export function MonthlySpendingChart({ months, monthName, isCurrentMonth }: MonthlySpendingChartProps) {
  const max = Math.max(...months.map((month) => month.expenses), 0)

  return (
    <Card className="flex flex-col p-5 tablet:p-6">
      <h2 className="font-display text-section font-semibold text-ink">Monthly spending</h2>
      <p className="mt-0.5 text-helper text-ink-muted">
        Last {months.length} months · {monthName}
        {isCurrentMonth ? ' to date' : ''}
      </p>

      {/* Top padding leaves room for the tallest bar's label. */}
      <ul
        aria-label="Spending per month"
        className="mt-6 flex min-h-60 flex-1 items-stretch gap-3 border-b border-line pt-7 desktop:gap-4"
      >
        {months.map((month) => (
          <li
            key={month.from}
            aria-label={`${month.label}${month.isSelected && isCurrentMonth ? ' to date' : ''}: ${formatCurrency(month.expenses)}`}
            className="flex flex-1 items-end justify-center"
          >
            <div
              aria-hidden="true"
              className={cn(
                'relative w-full max-w-14 rounded-t-[6px] transition-[height] duration-300 motion-reduce:transition-none',
                month.isSelected ? 'bg-primary' : 'bg-primary/25',
              )}
              style={{ height: barHeight(month.expenses, max) }}
            >
              <span
                className={cn(
                  'absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 text-helper whitespace-nowrap tabular-nums',
                  month.isSelected ? 'font-semibold text-ink' : 'text-ink-muted',
                )}
              >
                {formatChartAmount(month.expenses)}
              </span>
            </div>
          </li>
        ))}
      </ul>

      <div aria-hidden="true" className="mt-2.5 flex gap-3 desktop:gap-4">
        {months.map((month) => (
          <span
            key={month.from}
            className={cn('flex-1 truncate text-center text-helper', month.isSelected ? 'font-semibold text-ink' : 'text-ink-muted')}
          >
            {month.shortLabel}
          </span>
        ))}
      </div>
    </Card>
  )
}
