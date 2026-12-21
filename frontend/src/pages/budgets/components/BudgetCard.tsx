import { useId } from 'react'
import { Card } from '../../../components/ui/Card'
import { cn } from '../../../lib/cn'
import { formatCurrency } from '../../../lib/format'
import type { Budget } from '../../../types/budget'
import { BUDGET_PERIOD_UNITS } from '../constants'
import type { BudgetProgress, BudgetStatus } from '../types'
import { getPeriodLabel } from '../utils/budgetForm'
import { BudgetProgressBar } from './BudgetProgressBar'

const STATUS_LABELS: Record<BudgetStatus, string> = {
  'on-track': 'On track',
  'near-limit': 'Near limit',
  over: 'Over budget',
}

const STATUS_BADGE_CLASSES: Record<BudgetStatus, string> = {
  'on-track': 'bg-primary-tint text-primary',
  'near-limit': 'bg-warning-bg text-warning-text',
  over: 'bg-danger-bg text-danger-text',
}

interface BudgetCardProps {
  budget: Budget
  progress: BudgetProgress
}

/** One budget: what's been spent of its limit this period, and whether that's a worry. */
export function BudgetCard({ budget, progress }: BudgetCardProps) {
  const titleId = useId()
  const unit = BUDGET_PERIOD_UNITS[budget.period]
  const { spent, left, percent, status } = progress

  return (
    <Card aria-labelledby={titleId} className="flex h-full flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 id={titleId} className="truncate text-card-title font-semibold text-ink">
            {budget.category}
          </h3>
          <p className="text-helper text-ink-muted">
            {getPeriodLabel(budget.period)}
            {budget.rollover && ' · Rolls over'}
          </p>
        </div>
        <span
          className={cn(
            'shrink-0 rounded-full px-2.5 py-0.5 text-helper font-semibold',
            STATUS_BADGE_CLASSES[status],
          )}
        >
          {STATUS_LABELS[status]}
        </span>
      </div>

      <p className="mt-4 text-ink tabular-nums">
        <span className="font-display text-[1.375rem] leading-tight font-semibold">{formatCurrency(spent)}</span>{' '}
        <span className="text-body text-ink-muted">of {formatCurrency(budget.limit)}</span>
      </p>

      <BudgetProgressBar percent={percent} status={status} className="mt-4" />

      <p
        className={cn(
          'mt-3 text-helper tabular-nums',
          status === 'over' ? 'font-semibold text-danger-text' : 'text-ink-muted',
        )}
      >
        {left >= 0
          ? `${formatCurrency(left)} left this ${unit}`
          : `${formatCurrency(-left)} over this ${unit}`}
        {' · '}
        {Math.round(percent)}% used · alert at {budget.alertPercent}%
      </p>
    </Card>
  )
}
