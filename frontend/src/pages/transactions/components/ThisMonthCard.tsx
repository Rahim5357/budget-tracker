import { formatCurrency } from '../../../lib/format'
import type { Transaction } from '../../../types/transaction'
import { getMonthTotal } from '../utils/transactionSummary'
import { SummaryCard } from './SummaryCard'

interface ThisMonthCardProps {
  /** YYYY-MM-DD of today. */
  today: string
  /** Undefined while transactions are loading or couldn't be loaded. */
  transactions: readonly Transaction[] | undefined
}

/** What has been spent so far this month. */
export function ThisMonthCard({ today, transactions }: ThisMonthCardProps) {
  const spent = transactions ? formatCurrency(getMonthTotal(transactions, 'expense', today)) : '—'

  return (
    <SummaryCard title="This month">
      <dl className="divide-y divide-line">
        <div className="flex items-baseline justify-between gap-3 pb-3">
          <dt className="text-body text-ink-muted">Spent</dt>
          <dd className="text-body font-semibold text-ink tabular-nums">{spent}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3 pt-3">
          <dt className="text-body text-ink-muted">Left in total budget</dt>
          <dd className="text-body text-ink-muted">Not set</dd>
        </div>
      </dl>
    </SummaryCard>
  )
}
