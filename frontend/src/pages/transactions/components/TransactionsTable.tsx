import { Card } from '../../../components/ui/Card'
import { Pagination } from '../../../components/ui/Pagination'
import { cn } from '../../../lib/cn'
import { formatSignedCurrency } from '../../../lib/format'
import type { Transaction } from '../../../types/transaction'
import { BODY_CELL_CLASSES, HEAD_CELL_CLASSES } from './tableStyles'
import { TransactionRow } from './TransactionRow'

interface PageRange {
  start: number
  end: number
  total: number
}

interface TransactionsTableProps {
  transactions: readonly Transaction[]
  /** Net of every transaction that matches the filters, across all pages. */
  netTotal: number
  range: PageRange
  page: number
  pageCount: number
  onPageChange: (page: number) => void
}

const COLUMNS = [
  { label: 'Date' },
  { label: 'Description' },
  { label: 'Category' },
  { label: 'Payment' },
  { label: 'Type' },
  { label: 'Amount', align: 'right' },
  { label: 'Actions', align: 'right' },
] as const

/** Transactions for one page, a net total row and pagination. Scrolls sideways on narrow screens. */
export function TransactionsTable({
  transactions,
  netTotal,
  range,
  page,
  pageCount,
  onPageChange,
}: TransactionsTableProps) {
  return (
    <Card>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-body">
          <caption className="sr-only">Transactions, newest first</caption>
          <thead className="border-b border-line">
            <tr>
              {COLUMNS.map((column) => (
                <th
                  key={column.label}
                  scope="col"
                  className={cn(HEAD_CELL_CLASSES, 'align' in column && 'text-right')}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <TransactionRow key={transaction.id} transaction={transaction} />
            ))}
          </tbody>
          <tfoot className="border-t border-line bg-background/60">
            <tr>
              <th scope="row" colSpan={4} className={cn(BODY_CELL_CLASSES, 'py-3 text-left font-semibold text-ink')}>
                Total
              </th>
              <td className={cn(BODY_CELL_CLASSES, 'py-3 text-ink-muted')}>Net</td>
              <td
                className={cn(
                  BODY_CELL_CLASSES,
                  'py-3 text-right font-semibold whitespace-nowrap tabular-nums',
                  netTotal >= 0 ? 'text-primary' : 'text-danger',
                )}
              >
                {formatSignedCurrency(netTotal)}
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-4">
        <p className="text-body text-ink-muted" aria-live="polite">
          Showing {range.start}–{range.end} of {range.total}
        </p>
        <Pagination page={page} pageCount={pageCount} onPageChange={onPageChange} />
      </div>
    </Card>
  )
}
