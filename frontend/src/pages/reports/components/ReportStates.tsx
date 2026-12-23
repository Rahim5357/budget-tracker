import { AlertCircleIcon, BarChartIcon, CalendarIcon, PlusIcon } from '../../../components/icons'
import { Button, ButtonLink } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { EmptyState } from '../../../components/ui/EmptyState'
import { ROUTES } from '../../../constants/routes'
import { REPORT_PERIOD_MONTHS } from '../constants'
import type { ReportPeriod } from '../types'

/** Decorative picture for "No report yet": a bar chart card with a plus badge. */
function ReportsIllustration() {
  return (
    <svg width="92" height="74" viewBox="0 0 92 74" fill="none" aria-hidden="true" focusable="false" className="text-primary">
      <rect x="0" y="0" width="84" height="66" rx="10" className="fill-primary-tint" />
      <rect x="14" y="30" width="8" height="18" rx="2" fill="currentColor" opacity="0.25" />
      <rect x="28" y="18" width="8" height="30" rx="2" fill="currentColor" opacity="0.35" />
      <rect x="42" y="26" width="8" height="22" rx="2" fill="currentColor" opacity="0.25" />
      <rect x="10" y="52" width="48" height="2.5" rx="1.25" fill="currentColor" opacity="0.3" />
      <circle cx="74" cy="56" r="16" fill="currentColor" />
      <path d="M74 48v16M66 56h16" stroke="white" strokeWidth="2.75" strokeLinecap="round" />
    </svg>
  )
}

/** No transactions at all, so there is nothing to report on. */
export function NoReportCard() {
  return (
    <Card className="px-5 py-12 tablet:px-8 tablet:py-16">
      <EmptyState
        size="lg"
        media={<ReportsIllustration />}
        title="No report yet"
        description="Reports are built from your transactions. Add some income and expenses, and your totals, charts and month-by-month table appear here."
        actions={
          <ButtonLink icon={PlusIcon} to={ROUTES.addTransaction.path}>
            Add transaction
          </ButtonLink>
        }
      />
    </Card>
  )
}

interface EmptyPeriodCardProps {
  hint: string
  suggestedPeriod: ReportPeriod | null
  onShowPeriod: (period: ReportPeriod) => void
}

function periodButtonLabel(period: ReportPeriod): string {
  return period === 'year' ? 'Show the last year' : `Show last ${REPORT_PERIOD_MONTHS[period]} months`
}

/** There are transactions, just none in the chosen period. */
export function EmptyPeriodCard({ hint, suggestedPeriod, onShowPeriod }: EmptyPeriodCardProps) {
  return (
    <Card className="px-5 py-12 tablet:py-16">
      <EmptyState
        media={<CalendarIcon className="size-9 text-ink-secondary" />}
        title="Nothing recorded in this period"
        description={hint}
        actions={
          suggestedPeriod && (
            <Button variant="secondary" onClick={() => onShowPeriod(suggestedPeriod)}>
              {periodButtonLabel(suggestedPeriod)}
            </Button>
          )
        }
      />
    </Card>
  )
}

/** Spending is recorded but no income, so savings can't be worked out. */
export function NoIncomeCard() {
  return (
    <Card className="flex flex-col items-start gap-4 p-5 tablet:flex-row tablet:items-center tablet:justify-between tablet:px-6 print:hidden">
      <div className="flex items-start gap-3.5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-primary-tint text-primary">
          <BarChartIcon className="size-5" strokeWidth={2} />
        </span>
        <div>
          <h2 className="text-body font-semibold text-ink">No income recorded</h2>
          <p className="mt-0.5 text-helper text-ink-muted">Expenses show, but savings and savings rate need your income too.</p>
        </div>
      </div>
      <ButtonLink variant="tint" to={ROUTES.addTransaction.path} className="shrink-0">
        Add income
      </ButtonLink>
    </Card>
  )
}

interface ReportErrorCardProps {
  message: string
  /** HTTP status, when the server answered with one. */
  status: number | null
  onRetry: () => void
  isRetrying: boolean
}

/** Transactions couldn't be loaded, so no part of the report can be shown. */
export function ReportErrorCard({ message, status, onRetry, isRetrying }: ReportErrorCardProps) {
  return (
    <Card role="alert" className="px-5 py-12 tablet:py-16">
      <EmptyState
        size="lg"
        media={
          <span className="flex size-16 items-center justify-center rounded-full bg-danger-bg text-danger">
            <AlertCircleIcon className="size-8" strokeWidth={2} />
          </span>
        }
        title="We couldn’t build your report"
        description={`${message} Your data is safe — nothing was lost.`}
        actions={
          <Button onClick={onRetry} disabled={isRetrying}>
            {isRetrying ? 'Trying again…' : 'Try again'}
          </Button>
        }
        footnote={status !== null ? `Error ${status}` : undefined}
      />
    </Card>
  )
}
