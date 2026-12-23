import { useState } from 'react'
import { Card } from '../../../components/ui/Card'
import { cn } from '../../../lib/cn'
import { formatCompactCurrency, formatCurrency } from '../../../lib/format'
import type { CategoryShare } from '../types'

interface SpendingDonutProps {
  categories: readonly CategoryShare[]
  total: number
}

const SIZE = 120
const STROKE = 16
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
/** Surface-coloured gap between slices, in the same units as the circle. */
const GAP = 1.5

/** "34%", or "<1%" for a sliver that would otherwise read 0%. */
function formatShare(percent: number): string {
  return percent > 0 && percent < 1 ? '<1%' : `${Math.round(percent)}%`
}

/** "Where the money went": spending split by category. Hover or focus a row or slice for its amount. */
export function SpendingDonut({ categories, total }: SpendingDonutProps) {
  const [activeName, setActiveName] = useState<string | null>(null)
  const active = categories.find((category) => category.name === activeName) ?? null

  const slices = categories.map((category, index) => {
    const length = (category.percent / 100) * CIRCUMFERENCE
    const before = categories.slice(0, index).reduce((sum, previous) => sum + previous.percent, 0)
    // A lone slice is the whole ring, so it needs no gap.
    const gap = categories.length > 1 ? Math.min(GAP, length / 2) : 0
    return { category, dash: Math.max(length - gap, 0), start: (before / 100) * CIRCUMFERENCE }
  })

  return (
    <Card className="p-5 break-inside-avoid tablet:p-6">
      <h2 className="font-display text-section font-semibold text-ink">Where the money went</h2>

      {categories.length === 0 ? (
        <p className="mt-6 rounded-control border border-dashed border-input-border px-4 py-10 text-center text-body text-ink-muted">
          Nothing spent in this period.
        </p>
      ) : (
        <div className="mt-6 flex flex-col items-center gap-6 tablet:flex-row tablet:items-center desktop:flex-col min-[1440px]:flex-row">
          <div className="relative size-44 shrink-0">
            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="size-full -rotate-90" aria-hidden="true" focusable="false">
              {slices.map(({ category, dash, start }) => (
                <circle
                  key={category.name}
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  stroke={category.color}
                  strokeWidth={STROKE}
                  strokeDasharray={`${dash} ${CIRCUMFERENCE - dash}`}
                  strokeDashoffset={-start}
                  onPointerEnter={() => setActiveName(category.name)}
                  onPointerLeave={() => setActiveName(null)}
                  className={cn('transition-opacity', active && active.name !== category.name && 'opacity-30')}
                />
              ))}
            </svg>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
              <span className="max-w-full truncate font-display text-[1.375rem] leading-tight font-semibold text-ink tabular-nums">
                {active ? formatCompactCurrency(active.amount) : formatCompactCurrency(total)}
              </span>
              <span className="max-w-full truncate text-helper text-ink-muted">{active ? active.name : 'spent'}</span>
            </div>
          </div>

          <ul className="flex w-full min-w-0 flex-col gap-1">
            {categories.map((category) => (
              <li
                key={category.name}
                tabIndex={0}
                aria-label={`${category.name}: ${formatShare(category.percent)}, ${formatCurrency(category.amount)}`}
                onPointerEnter={() => setActiveName(category.name)}
                onPointerLeave={() => setActiveName(null)}
                onFocus={() => setActiveName(category.name)}
                onBlur={() => setActiveName(null)}
                className={cn(
                  'flex items-center gap-3 rounded-nav px-2 py-1.5 text-body outline-none',
                  'focus-visible:outline-2 focus-visible:outline-primary',
                  active?.name === category.name && 'bg-background',
                )}
              >
                <span aria-hidden="true" className="size-3 shrink-0 rounded-[3px]" style={{ backgroundColor: category.color }} />
                <span className="min-w-0 flex-1 truncate text-ink">{category.name}</span>
                <span className="font-semibold text-ink tabular-nums">{formatShare(category.percent)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}
