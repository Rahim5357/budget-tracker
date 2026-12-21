import { AlertCircleIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { EmptyState } from '../../../components/ui/EmptyState'

interface BudgetsErrorCardProps {
  message: string
  onRetry: () => void
  isRetrying: boolean
}

export function BudgetsErrorCard({ message, onRetry, isRetrying }: BudgetsErrorCardProps) {
  return (
    <Card role="alert" className="px-5 py-12 tablet:py-16">
      <EmptyState
        media={<AlertCircleIcon className="size-8 text-danger" />}
        title="Couldn’t load budgets"
        description={message}
        actions={
          <Button variant="secondary" onClick={onRetry} disabled={isRetrying}>
            {isRetrying ? 'Trying again…' : 'Try again'}
          </Button>
        }
      />
    </Card>
  )
}
