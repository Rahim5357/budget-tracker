import { useId } from 'react'
import { PlusIcon } from '../../../components/icons'
import { Card } from '../../../components/ui/Card'
import { cn } from '../../../lib/cn'
import { formatCurrency } from '../../../lib/format'
import type { Budget } from '../../../types/budget'
import type { BudgetProgress, BudgetStatus } from '../types'
import { BudgetProgressBar } from './BudgetProgressBar'

const STATUS_LABELS: Record<BudgetStatus, string> = {
  'on-track': 'On track',
  'near-limit': 'Near limit',
  full: 'Fully used',
  over: 'Over budget',
}

const STATUS_BADGE_CLASSES: Record<BudgetStatus, string> = {
  'on-track': 'bg-primary-tint text-primary',
  'near-limit': 'bg-warning-bg text-warning-text',
  full: 'bg-warning-bg text-warning-text',
  over: 'bg-danger-bg text-danger-text',
}

/** The line under the bar: what's left (or over), then the share used. A fully used budget has just "₹0 left". */
function getFooterText({ left, percent, status }: BudgetProgress): string {
  if (status === 'full') return `${formatCurrency(0)} left`
  const amount = left >= 0 ? `${formatCurrency(left)} left` : `${formatCurrency(-left)} over`
  return `${amount} · ${Math.round(percent)}%`
}

interface BudgetCardProps {
  budget: Budget
  progress: BudgetProgress
}

/** One budget: what's been spent of its limit this period, and whether that's a worry. */
export function BudgetCard({ budget, progress }: BudgetCardProps) {
  const titleId = useId()
  const { spent, percent, status } = progress
  const isOver = status === 'over'

  return (
    <Card aria-labelledby={titleId} className={cn('flex h-full flex-col p-5', isOver && 'border-danger/30')}>
      <div className="flex items-start justify-between gap-3">
        <h3 id={titleId} className="min-w-0 truncate text-card-title font-semibold text-ink">
          {budget.category}
        </h3>
        <span
          className={cn(
            'shrink-0 rounded-full px-2.5 py-0.5 text-helper font-semibold',
            STATUS_BADGE_CLASSES[status],
          )}
        >
          {STATUS_LABELS[status]}
        </span>
      </div>

      <p className="mt-4 tabular-nums">
        <span
          className={cn(
            'font-display text-[1.375rem] leading-tight font-semibold',
            isOver ? 'text-danger' : 'text-ink',
          )}
        >
          {formatCurrency(spent)}
        </span>{' '}
        <span className="text-body text-ink-muted">of {formatCurrency(budget.limit)}</span>
      </p>

      <BudgetProgressBar percent={percent} status={status} className="mt-4" />

      <p
        className={cn(
          'mt-3 text-helper tabular-nums',
          isOver ? 'font-semibold text-danger-text' : 'text-ink-muted',
        )}
      >
        {getFooterText(progress)}
      </p>
    </Card>
  )
}

interface AddCategoryCardProps {
  onClick: () => void
}

/** Dashed tile after the budgets: takes you to the Set a budget form. */
export function AddCategoryCard({ onClick }: AddCategoryCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-full min-h-40 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-card border border-dashed border-input-border text-body font-medium text-ink-secondary transition-colors hover:bg-card hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <PlusIcon className="size-5" strokeWidth={2} />
      Add category
    </button>
  )
}
