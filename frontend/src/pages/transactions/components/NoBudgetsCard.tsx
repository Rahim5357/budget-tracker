import { PieClockIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { EmptyState } from '../../../components/ui/EmptyState'
import { BUDGET_WARNING_PERCENT } from '../constants'

interface NoBudgetsCardProps {
  onCreateBudget: () => void
}

export function NoBudgetsCard({ onCreateBudget }: NoBudgetsCardProps) {
  return (
    <Card className="flex flex-1 items-center justify-center px-5 py-10 tablet:py-12">
      <EmptyState
        media={<PieClockIcon className="size-8 text-primary" strokeWidth={2} />}
        title="No budgets set"
        description={`Set a monthly limit for a category and we’ll warn you at ${BUDGET_WARNING_PERCENT}%.`}
        actions={
          <Button variant="tint" onClick={onCreateBudget}>
            Create a budget
          </Button>
        }
      />
    </Card>
  )
}
