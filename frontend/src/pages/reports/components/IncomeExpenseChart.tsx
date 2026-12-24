import { useState } from 'react'
import { Card } from '../../../components/ui/Card'
import { cn } from '../../../lib/cn'
import { formatCurrency } from '../../../lib/format'
import type { ReportBucket } from '../types'

interface IncomeExpenseChartProps {
  buckets: readonly ReportBucket[]
}

const SERIES = [
  { key: 'income', label: 'Income', color: 'bg-chart-income' },
  { key: 'expenses', label: 'Expenses', color: 'bg-chart-expense' },
] as const

/** Height of a bar as a share of the tallest one. A value above zero always shows a sliver. */
function barHeight(value: number, max: number): string {
  if (value <= 0 || max <= 0) return '0%'
  return `${Math.max((value / max) * 100, 1.5)}%`
}

/** Paired bars per month (or week). Hover or focus a column for its figures; the table has them all. */
export function IncomeExpenseChart({ buckets }: IncomeExpenseChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const max = Math.max(...buckets.map((bucket) => Math.max(bucket.income, bucket.expenses)), 0)
  const lastIndex = buckets.length - 1

  return (
    <Card className="flex flex-col p-5 break-inside-avoid tablet:p-6" clip={false}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-section font-semibold text-ink">Income vs expenses</h2>
        <ul aria-label="Legend" className="flex items-center gap-5 text-body text-ink-secondary">
          {SERIES.map((series) => (
            <li key={series.key} className="flex items-center gap-2">
              <span aria-hidden="true" className={cn('size-3 rounded-[3px]', series.color)} />
              {series.label}
            </li>
          ))}
        </ul>
      </div>

      {/* 240px tall; on desktop it grows to fill the card when the donut beside it is taller. */}
      <div
        className="mt-8 flex h-60 items-stretch border-b border-line desktop:h-auto desktop:min-h-60 desktop:flex-1"
        onPointerLeave={() => setActiveIndex(null)}
      >
        {buckets.map((bucket, index) => {
          const isActive = activeIndex === index
          return (
            <div
              key={bucket.from}
              tabIndex={0}
              aria-label={`${bucket.label}${bucket.isToDate ? ' to date' : ''}: income ${formatCurrency(bucket.income)}, expenses ${formatCurrency(bucket.expenses)}`}
              onPointerEnter={() => setActiveIndex(index)}
              onFocus={() => setActiveIndex(index)}
              onBlur={() => setActiveIndex(null)}
              className={cn(
                'relative flex flex-1 items-end justify-center gap-1.5 rounded-t-nav px-1 outline-none',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                isActive && 'bg-background',
              )}
            >
              {SERIES.map((series) => (
                <span
                  key={series.key}
                  aria-hidden="true"
                  className={cn('w-full max-w-8 rounded-t-[4px] transition-[height] duration-300 motion-reduce:transition-none', series.color)}
                  style={{ height: barHeight(bucket[series.key], max) }}
                />
              ))}

              {isActive && (
                <div
                  role="presentation"
                  className={cn(
                    'pointer-events-none absolute bottom-full z-10 mb-2 w-max rounded-control bg-strip px-3 py-2.5 text-helper text-white shadow-lg',
                    index === 0 ? 'left-0' : index === lastIndex ? 'right-0' : 'left-1/2 -translate-x-1/2',
                  )}
                >
                  <p className="font-semibold">
                    {bucket.label}
                    {bucket.isToDate && <span className="font-normal text-white/70"> to date</span>}
                  </p>
                  <dl className="mt-1.5 grid grid-cols-[auto_auto] gap-x-4 gap-y-1">
                    {SERIES.map((series) => (
                      <div key={series.key} className="contents">
                        <dt className="flex items-center gap-2 text-white/75">
                          <span aria-hidden="true" className={cn('h-0.5 w-3 rounded-full', series.color)} />
                          {series.label}
                        </dt>
                        <dd className="text-right font-semibold tabular-nums">{formatCurrency(bucket[series.key])}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div aria-hidden="true" className="mt-3 flex">
        {buckets.map((bucket) => (
          <span key={bucket.from} className="flex-1 truncate text-center text-helper text-ink-muted">
            {bucket.shortLabel}
          </span>
        ))}
      </div>
    </Card>
  )
}
