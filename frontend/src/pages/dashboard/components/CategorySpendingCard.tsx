import { Card } from '../../../components/ui/Card'
import { ROUTES } from '../../../constants/routes'
import { cn } from '../../../lib/cn'
import { formatCurrency } from '../../../lib/format'
import { Link } from '../../../router/Link'
import { BudgetProgressBar } from '../../budgets/components/BudgetProgressBar'
import type { CategorySpending } from '../types'
import { SectionError } from './SectionError'
import { CARD_LINK_CLASSES } from './styles'

interface CategorySpendingCardProps {
  categories: readonly CategorySpending[]
  /** Budgets failed to load: shows a retry in place of the list. */
  error: { onRetry: () => void; isRetrying: boolean } | null
}

function CategoryRow({ budget, progress }: CategorySpending) {
  const isOver = progress.status === 'over'
  return (
    <li>
      <div className="flex items-baseline justify-between gap-3 text-body">
        <span className="min-w-0 truncate text-ink">{budget.category}</span>
        <span className={cn('shrink-0 tabular-nums', isOver ? 'font-semibold text-danger' : 'text-ink-secondary')}>
          {formatCurrency(progress.spent)} / {formatCurrency(budget.limit)}
          {isOver && ' · over'}
        </span>
      </div>
      <BudgetProgressBar percent={progress.percent} status={progress.status} className="mt-2" />
    </li>
  )
}

/** Each monthly budget with what's been spent of it this month. */
export function CategorySpendingCard({ categories, error }: CategorySpendingCardProps) {
  const renderBody = () => {
    if (error) return <SectionError title="Budgets didn’t load" {...error} />
    if (categories.length === 0) {
      return (
        <div className="flex flex-1 flex-col items-center justify-center rounded-control border border-dashed border-input-border px-4 py-10 text-center">
          <p className="text-body font-semibold text-ink">No monthly budgets yet</p>
          <p className="mt-1 max-w-[22rem] text-body text-ink-muted">
            Set a limit for a category and see how much of it is spent here.
          </p>
          <Link to={ROUTES.budgets.path} className={cn(CARD_LINK_CLASSES, 'mt-3')}>
            Set a budget
          </Link>
        </div>
      )
    }
    return (
      <ul className="flex flex-col gap-4">
        {categories.map((category) => (
          <CategoryRow key={category.budget.id} {...category} />
        ))}
      </ul>
    )
  }

  return (
    <Card className="flex flex-col gap-5 p-5 tablet:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-section font-semibold text-ink">Spending by category</h2>
        {!error && categories.length > 0 && (
          <Link to={ROUTES.budgets.path} className={CARD_LINK_CLASSES}>
            Manage budgets
          </Link>
        )}
      </div>
      {renderBody()}
    </Card>
  )
}
