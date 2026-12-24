import { AlertTriangleIcon, RefreshIcon } from '../../../components/icons'
import { Button, ButtonLink } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { EmptyState } from '../../../components/ui/EmptyState'
import { ROUTES } from '../../../constants/routes'

interface DashboardErrorCardProps {
  message: string
  /** HTTP status, when the server answered with one. */
  status: number | null
  onRetry: () => void
  isRetrying: boolean
}

/** Transactions couldn't be loaded, so no part of the dashboard can be worked out. */
export function DashboardErrorCard({ message, status, onRetry, isRetrying }: DashboardErrorCardProps) {
  return (
    <Card role="alert" className="px-5 py-12 tablet:py-16">
      <EmptyState
        size="lg"
        media={
          <span className="flex size-16 items-center justify-center rounded-full bg-danger-bg text-danger">
            <AlertTriangleIcon className="size-8" strokeWidth={2} />
          </span>
        }
        title="We couldn’t load your dashboard"
        description={`${message} Your data is safe — nothing was lost.`}
        actions={
          <>
            <Button icon={RefreshIcon} onClick={onRetry} disabled={isRetrying}>
              {isRetrying ? 'Trying again…' : 'Try again'}
            </Button>
            <ButtonLink variant="secondary" to={ROUTES.transactions.path}>
              Go to transactions
            </ButtonLink>
          </>
        }
        footnote={status !== null ? `Error ${status}` : undefined}
      />
    </Card>
  )
}
