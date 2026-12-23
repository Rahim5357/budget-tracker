import { Card } from '../../../components/ui/Card'
import { Skeleton } from '../../../components/ui/Skeleton'
import { IncomeExpenseChartLoading } from './IncomeExpenseChartLoading'
import { ReportTableLoading } from './ReportTableLoading'
import { ReportSummaryCardsLoading } from './ReportSummaryCardsLoading'

const LEGEND_WIDTHS = ['w-[85%]', 'w-full', 'w-[75%]', 'w-[90%]', 'w-[70%]', 'w-[80%]']
const PULSE = 'animate-pulse motion-reduce:animate-none'

/** Placeholder for the whole report while transactions load, laid out like the real thing. */
export function ReportsLoading() {
  return (
    <div role="status" className="flex flex-col gap-5">
      <span className="sr-only">Loading your report…</span>

      <ReportSummaryCardsLoading />

      <div aria-hidden="true" className="grid gap-5 desktop:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <IncomeExpenseChartLoading announce={false} />
        <Card className="p-5 tablet:p-6">
          <h2 className="font-display text-section font-semibold text-ink">Where the money went</h2>
          <div className={`mt-6 flex flex-col items-center gap-6 tablet:flex-row desktop:flex-col min-[1440px]:flex-row ${PULSE}`}>
            <div className="size-44 shrink-0 rounded-full border-[24px] border-track" />
            <div className="flex w-full flex-col gap-3.5">
              {LEGEND_WIDTHS.map((width, index) => (
                <Skeleton key={index} className={`h-3 ${width}`} />
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div aria-hidden="true">
        <ReportTableLoading announce={false} />
      </div>
    </div>
  )
}
