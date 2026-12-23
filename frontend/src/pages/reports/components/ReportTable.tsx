import { Card } from '../../../components/ui/Card'
import { cn } from '../../../lib/cn'
import { formatCurrency } from '../../../lib/format'
import { BODY_CELL_CLASSES, HEAD_CELL_CLASSES } from '../../transactions/components/tableStyles'
import type { Report } from '../types'

interface ReportTableProps {
  report: Report
  onDownloadCsv: () => void
}

function formatRate(rate: number | null): string {
  return rate === null ? '—' : `${Math.round(rate)}%`
}

/** The lowest and highest savings rates, when there are at least two different ones to compare. */
function getRateExtremes(report: Report): { lowest: number; highest: number } | null {
  const rates = report.buckets.map((bucket) => bucket.savingsRate).filter((rate) => rate !== null)
  if (rates.length < 2) return null
  const lowest = Math.min(...rates)
  const highest = Math.max(...rates)
  return Math.round(lowest) === Math.round(highest) ? null : { lowest, highest }
}

/** Income, spending and savings for each month (or week), with a total row. */
export function ReportTable({ report, onDownloadCsv }: ReportTableProps) {
  const unitTitle = report.bucketUnit === 'week' ? 'Week' : 'Month'
  const extremes = getRateExtremes(report)
  const columns = [unitTitle, 'Income', 'Expenses', 'Saved', 'Savings rate']

  return (
    <Card className="break-inside-avoid">
      <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3 tablet:px-6">
        <h2 className="font-display text-section font-semibold text-ink">{unitTitle} by {unitTitle.toLowerCase()}</h2>
        <button
          type="button"
          onClick={onDownloadCsv}
          className="cursor-pointer text-body font-medium text-primary underline underline-offset-2 hover:text-primary-hover focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary print:hidden"
        >
          Download CSV
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-body">
          <caption className="sr-only">
            Income, expenses and savings by {unitTitle.toLowerCase()}, with the total in the last row
          </caption>
          <thead className="border-b border-line">
            <tr>
              {columns.map((column, index) => (
                <th
                  key={column}
                  scope="col"
                  className={cn(HEAD_CELL_CLASSES, index > 0 && 'text-right', 'first:pl-5 last:pr-5 tablet:first:pl-6 tablet:last:pr-6')}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {report.buckets.map((bucket) => {
              const rate = bucket.savingsRate
              const isLowest = extremes !== null && rate === extremes.lowest
              const isHighest = extremes !== null && rate === extremes.highest
              return (
                <tr key={bucket.from}>
                  <th scope="row" className={cn(BODY_CELL_CLASSES, 'pl-5 text-left font-medium text-ink tablet:pl-6')}>
                    {bucket.label}
                    {bucket.isToDate && <span className="ml-1.5 text-helper font-normal text-ink-muted">to date</span>}
                  </th>
                  <td className={cn(BODY_CELL_CLASSES, 'text-right text-ink tabular-nums')}>{formatCurrency(bucket.income)}</td>
                  <td className={cn(BODY_CELL_CLASSES, 'text-right text-ink tabular-nums')}>{formatCurrency(bucket.expenses)}</td>
                  <td className={cn(BODY_CELL_CLASSES, 'text-right tabular-nums', bucket.saved < 0 ? 'text-danger' : 'text-ink')}>
                    {bucket.saved < 0 ? `−${formatCurrency(-bucket.saved)}` : formatCurrency(bucket.saved)}
                  </td>
                  <td
                    className={cn(
                      BODY_CELL_CLASSES,
                      'pr-5 text-right tabular-nums tablet:pr-6',
                      isLowest ? 'font-semibold text-warning' : isHighest ? 'font-semibold text-primary' : 'text-ink',
                    )}
                  >
                    {formatRate(rate)}
                    {isLowest && <span className="sr-only"> (lowest)</span>}
                    {isHighest && <span className="sr-only"> (highest)</span>}
                  </td>
                </tr>
              )
            })}
          </tbody>
          <tfoot className="border-t border-line bg-background/60">
            <tr className="font-semibold text-ink">
              <th scope="row" className={cn(BODY_CELL_CLASSES, 'pl-5 text-left tablet:pl-6')}>Total</th>
              <td className={cn(BODY_CELL_CLASSES, 'text-right tabular-nums')}>{formatCurrency(report.income)}</td>
              <td className={cn(BODY_CELL_CLASSES, 'text-right tabular-nums')}>{formatCurrency(report.expenses)}</td>
              <td className={cn(BODY_CELL_CLASSES, 'text-right tabular-nums', report.saved < 0 && 'text-danger')}>
                {report.saved < 0 ? `−${formatCurrency(-report.saved)}` : formatCurrency(report.saved)}
              </td>
              <td className={cn(BODY_CELL_CLASSES, 'pr-5 text-right tabular-nums tablet:pr-6')}>{formatRate(report.savingsRate)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Card>
  )
}
