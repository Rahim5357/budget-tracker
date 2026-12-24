import { Card } from '../../../components/ui/Card'
import { ROUTES } from '../../../constants/routes'
import { cn } from '../../../lib/cn'
import { formatShortDate, formatSignedCurrency } from '../../../lib/format'
import { isIncome } from '../../../lib/transactionKind'
import { Link } from '../../../router/Link'
import type { Transaction } from '../../../types/transaction'
import { BODY_CELL_CLASSES, HEAD_CELL_CLASSES } from '../../transactions/components/tableStyles'
import { getSignedAmount } from '../../transactions/utils/transactionAmount'
import { CARD_LINK_CLASSES } from './styles'

const COLUMNS = ['Date', 'Description', 'Category', 'Amount']
const EDGE_CELL_CLASSES = 'first:pl-5 last:pr-5 tablet:first:pl-6 tablet:last:pr-6'

interface RecentTransactionsCardProps {
  transactions: readonly Transaction[]
  /** "December" */
  monthName: string
}

/** The latest few transactions of the month, with a link to the full list. */
export function RecentTransactionsCard({ transactions, monthName }: RecentTransactionsCardProps) {
  return (
    <Card className="flex flex-col">
      <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3 tablet:px-6">
        <h2 className="font-display text-section font-semibold text-ink">Recent transactions</h2>
        <Link to={ROUTES.transactions.path} className={CARD_LINK_CLASSES}>
          View all
        </Link>
      </div>

      {transactions.length === 0 ? (
        <div className="mx-5 mb-5 flex flex-1 flex-col items-center justify-center rounded-control border border-dashed border-input-border px-4 py-10 text-center tablet:mx-6 tablet:mb-6">
          <p className="text-body text-ink-muted">Nothing recorded in {monthName}.</p>
          <Link to={ROUTES.addTransaction.path} className={cn(CARD_LINK_CLASSES, 'mt-2')}>
            Add a transaction
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-body">
            <caption className="sr-only">The latest transactions in {monthName}, newest first</caption>
            <thead className="border-b border-line">
              <tr>
                {COLUMNS.map((column, index) => (
                  <th
                    key={column}
                    scope="col"
                    className={cn(HEAD_CELL_CLASSES, EDGE_CELL_CLASSES, index === COLUMNS.length - 1 && 'text-right')}
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {transactions.map((transaction) => {
                const income = isIncome(transaction)
                return (
                  <tr key={transaction.id}>
                    <td className={cn(BODY_CELL_CLASSES, EDGE_CELL_CLASSES, 'whitespace-nowrap text-ink-muted')}>
                      <time dateTime={transaction.date}>{formatShortDate(transaction.date)}</time>
                    </td>
                    <td className={cn(BODY_CELL_CLASSES, 'font-medium text-ink')}>{transaction.description}</td>
                    <td className={cn(BODY_CELL_CLASSES, 'text-ink-secondary')}>{transaction.category}</td>
                    <td
                      className={cn(
                        BODY_CELL_CLASSES,
                        EDGE_CELL_CLASSES,
                        'text-right font-semibold whitespace-nowrap tabular-nums',
                        income ? 'text-primary' : 'text-ink',
                      )}
                    >
                      {formatSignedCurrency(getSignedAmount(transaction))}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
