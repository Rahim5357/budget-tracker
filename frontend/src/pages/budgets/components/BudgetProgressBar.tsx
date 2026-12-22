import { cn } from '../../../lib/cn'
import type { BudgetStatus } from '../types'

const FILL_CLASSES: Record<BudgetStatus, string> = {
  'on-track': 'bg-primary',
  'near-limit': 'bg-warning',
  full: 'bg-warning',
  over: 'bg-danger',
}

const DARK_FILL_CLASSES: Record<BudgetStatus, string> = {
  'on-track': 'bg-primary-tint',
  'near-limit': 'bg-warning-bg',
  full: 'bg-warning-bg',
  over: 'bg-danger-bg',
}

interface BudgetProgressBarProps {
  percent: number
  status: BudgetStatus
  tone?: 'light' | 'dark'
  className?: string
}

/** A thin bar showing how much of a limit is spent. Decorative: the amounts are always in the text beside it. */
export function BudgetProgressBar({ percent, status, tone = 'light', className }: BudgetProgressBarProps) {
  const width = Math.min(Math.max(percent, 0), 100)

  return (
    <div
      aria-hidden="true"
      className={cn('h-2 overflow-hidden rounded-full', tone === 'dark' ? 'bg-white/14' : 'bg-track', className)}
    >
      <div
        className={cn('h-full rounded-full', (tone === 'dark' ? DARK_FILL_CLASSES : FILL_CLASSES)[status])}
        style={{ width: `${width}%` }}
      />
    </div>
  )
}
