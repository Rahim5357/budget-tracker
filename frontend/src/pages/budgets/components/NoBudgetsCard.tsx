import { useId } from 'react'
import { PlusIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { EmptyState } from '../../../components/ui/EmptyState'
import { BUDGET_WARNING_PERCENT, COMMON_BUDGET_CATEGORIES } from '../constants'
import { BudgetsIllustration } from './BudgetsIllustration'

interface NoBudgetsCardProps {
  onCreateBudget: () => void
  /** Called with a quick-start category to prefill the form with. */
  onPickCategory: (category: string) => void
}

export function NoBudgetsCard({ onCreateBudget, onPickCategory }: NoBudgetsCardProps) {
  const quickStartId = useId()

  return (
    <Card className="flex flex-col items-center justify-center px-5 py-12 tablet:px-10 tablet:py-16">
      <EmptyState
        size="lg"
        media={<BudgetsIllustration />}
        title="No budgets yet"
        description={`Set a monthly limit for a category and we’ll warn you at ${BUDGET_WARNING_PERCENT}%. Your spending still shows on Transactions and Reports in the meantime.`}
        actions={
          <Button icon={PlusIcon} onClick={onCreateBudget}>
            Create a budget
          </Button>
        }
        className="[&>p]:max-w-[27rem]"
      />

      <div role="group" aria-labelledby={quickStartId} className="mt-8 flex max-w-[34rem] flex-col items-center">
        <p id={quickStartId} className="text-[0.875rem] leading-5 font-medium text-ink-secondary">
          Or start with a common category
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {COMMON_BUDGET_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => onPickCategory(category)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-input-border bg-card px-4 text-body text-ink transition-colors hover:border-primary/40 hover:bg-primary-tint/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <PlusIcon className="size-3.5 text-ink-secondary" strokeWidth={2.25} />
              {category}
            </button>
          ))}
        </div>
      </div>
    </Card>
  )
}
