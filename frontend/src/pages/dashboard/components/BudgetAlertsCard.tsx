import { AlertCircleIcon, AlertTriangleIcon, CheckCircleIcon } from '../../../components/icons'
import { Card } from '../../../components/ui/Card'
import { Skeleton } from '../../../components/ui/Skeleton'
import { cn } from '../../../lib/cn'
import type { BudgetAlert, BudgetAlertTone } from '../types'
import { SectionError } from './SectionError'

const TONE_CLASSES: Record<BudgetAlertTone, { box: string; text: string }> = {
  danger: { box: 'bg-danger-bg', text: 'text-danger-text' },
  warning: { box: 'bg-warning-bg', text: 'text-warning-text' },
}

interface BudgetAlertsCardProps {
  alerts: readonly BudgetAlert[]
  /** False when no monthly budgets are set, so there is nothing to warn about yet. */
  hasBudgets: boolean
  /** The budget figures are still loading: placeholders in place of the alerts. */
  isLoading: boolean
  /** The budget figures failed to load: shows a retry in place of the alerts. */
  error: { onRetry: () => void; isRetrying: boolean } | null
}

/** Budgets that are over, full or past their alert level this month. */
export function BudgetAlertsCard({ alerts, hasBudgets, isLoading, error }: BudgetAlertsCardProps) {
  const renderBody = () => {
    if (error) return <SectionError title="Alerts didn’t load" {...error} />
    if (isLoading) {
      return (
        <div role="status" className="flex flex-col gap-3 animate-pulse motion-reduce:animate-none">
          <span className="sr-only">Loading budget alerts…</span>
          <Skeleton shape="control" className="h-16 w-full" />
          <Skeleton shape="control" className="h-16 w-full" />
        </div>
      )
    }
    if (alerts.length === 0) {
      return (
        <p className="flex flex-1 items-center gap-3 rounded-control bg-primary-tint px-4 py-4 text-body text-ink-secondary">
          <CheckCircleIcon className="size-5 shrink-0 text-primary" strokeWidth={2} />
          {hasBudgets ? 'Every budget is under its alert level.' : 'Set monthly budgets to get alerts here.'}
        </p>
      )
    }
    return (
      <ul className="flex flex-col gap-3">
        {alerts.map((alert) => {
          const tone = TONE_CLASSES[alert.tone]
          const Icon = alert.tone === 'danger' ? AlertCircleIcon : AlertTriangleIcon
          return (
            <li key={alert.id} className={cn('flex items-start gap-3 rounded-control px-4 py-3.5', tone.box)}>
              <Icon className={cn('mt-0.5 size-5 shrink-0', alert.tone === 'danger' ? 'text-danger' : 'text-warning')} strokeWidth={2} />
              <div className="min-w-0">
                <p className={cn('text-body font-semibold', tone.text)}>{alert.title}</p>
                <p className={cn('text-helper tabular-nums', tone.text)}>{alert.detail}</p>
              </div>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <Card className="flex flex-col gap-5 p-5 tablet:p-6">
      <h2 className="font-display text-section font-semibold text-ink">Budget alerts</h2>
      {renderBody()}
    </Card>
  )
}
