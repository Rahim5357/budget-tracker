import { formatCurrency } from '../../../lib/format'
import type { BudgetStatus } from '../types'
import type { BudgetTotals } from '../utils/budgetProgress'
import { BudgetProgressBar } from './BudgetProgressBar'

interface BudgetSummaryProps {
  totals: BudgetTotals
}

/** The dark strip over the cards: all budgets added together, each for its current period. */
export function BudgetSummary({ totals }: BudgetSummaryProps) {
  const { budgeted, spent, left, percent } = totals
  const status: BudgetStatus = spent > budgeted ? 'over' : 'on-track'
  const figures = [
    { label: 'Budgeted', value: formatCurrency(budgeted) },
    { label: 'Spent', value: formatCurrency(spent) },
    { label: left >= 0 ? 'Left' : 'Over', value: formatCurrency(Math.abs(left)) },
  ]

  return (
    <section aria-label="All budgets" className="rounded-card bg-strip px-5 py-6 text-white tablet:px-6">
      <div className="flex flex-col gap-6 desktop:flex-row desktop:items-center desktop:gap-10">
        <dl className="grid grid-cols-3 gap-6 desktop:flex desktop:gap-10">
          {figures.map(({ label, value }) => (
            <div key={label} className="flex min-w-0 flex-col gap-1.5">
              <dt className="text-helper text-white/70">{label}</dt>
              <dd className="truncate font-display text-[1.375rem] leading-tight font-semibold tabular-nums">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-1 flex-col gap-2.5">
          <p className="flex justify-between gap-3 text-helper text-white/70">
            <span>This period</span>
            <span className="tabular-nums">{Math.round(percent)}% of total used</span>
          </p>
          <BudgetProgressBar percent={percent} status={status} tone="dark" className="h-2.5" />
        </div>
      </div>
    </section>
  )
}
