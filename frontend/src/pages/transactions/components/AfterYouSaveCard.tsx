import { formatCurrency, formatMonthYear } from '../../../lib/format'
import { ROUTES } from '../../../constants/routes'
import { Link } from '../../../router/Link'
import type { Transaction } from '../../../types/transaction'
import type { TransactionKind } from '../types'
import { getCategoryMonthTotal } from '../utils/transactionSummary'
import { SummaryCard } from './SummaryCard'

interface AfterYouSaveCardProps {
  type: TransactionKind
  category: string
  /** The amount being added, or null while it isn't a valid number. */
  amount: number | null
  /** YYYY-MM-DD of the transaction being added. */
  date: string
  /** Undefined while transactions are loading or couldn't be loaded. */
  transactions: readonly Transaction[] | undefined
}

/** Previews the category's total for the month once this transaction is saved. */
export function AfterYouSaveCard({ type, category, amount, date, transactions }: AfterYouSaveCardProps) {
  const isExpense = type === 'expense'

  return (
    <SummaryCard
      title="After you save"
      subtitle={isExpense ? 'How this changes the category budget' : 'How this changes the category total'}
    >
      {!category || !date ? (
        <p className="text-[0.875rem] leading-5 text-ink-muted">
          Pick a category and date to see the effect.
        </p>
      ) : (
        <CategoryPreview
          isExpense={isExpense}
          category={category}
          amount={amount}
          date={date}
          total={
            transactions
              ? getCategoryMonthTotal(transactions, type, category, date) + (amount ?? 0)
              : null
          }
        />
      )}
    </SummaryCard>
  )
}

interface CategoryPreviewProps {
  isExpense: boolean
  category: string
  amount: number | null
  date: string
  /** Total including this transaction, or null when it can't be worked out. */
  total: number | null
}

function CategoryPreview({ isExpense, category, amount, date, total }: CategoryPreviewProps) {
  const month = formatMonthYear(date)

  return (
    <>
      <div className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 truncate text-body font-semibold text-ink">{category}</span>
        <span className="shrink-0 text-body text-ink-secondary tabular-nums">
          {total === null ? '—' : formatCurrency(total)}
        </span>
      </div>
      <p className="mt-1.5 text-helper text-ink-muted">
        {isExpense ? 'Spent' : 'Received'} in {month}
        {amount ? `, including this ${formatCurrency(amount)}` : ''}.
      </p>
      {isExpense && (
        <p className="mt-4 border-t border-line pt-4 text-helper text-ink-muted">
          No budget set for this category yet.{' '}
          <Link
            to={ROUTES.budgets.path}
            className="font-medium text-primary underline underline-offset-2 hover:text-primary-hover focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Set a budget
          </Link>
        </p>
      )}
    </>
  )
}
