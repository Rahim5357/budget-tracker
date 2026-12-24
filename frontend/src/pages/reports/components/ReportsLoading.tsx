import { IncomeExpenseChartLoading } from './IncomeExpenseChartLoading'
import { ReportTableLoading } from './ReportTableLoading'
import { SpendingDonutLoading } from './SpendingDonutLoading'
import { ReportSummaryCardsLoading } from './ReportSummaryCardsLoading'

/** Placeholder for the whole report while transactions load, laid out like the real thing. */
export function ReportsLoading() {
  return (
    <div role="status" className="flex flex-col gap-5">
      <span className="sr-only">Loading your report…</span>

      <ReportSummaryCardsLoading />

      <div aria-hidden="true" className="grid gap-5 desktop:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <IncomeExpenseChartLoading announce={false} />
        <SpendingDonutLoading announce={false} />
      </div>

      <div aria-hidden="true">
        <ReportTableLoading announce={false} />
      </div>
    </div>
  )
}
