import { Card } from '../../../components/ui/Card'

/** Income and expense heights for the placeholder bars, as shares of the chart. */
const BAR_HEIGHTS = [
  [100, 56],
  [100, 64],
  [100, 60],
  [100, 73],
  [100, 68],
  [100, 55],
]
const PULSE = 'animate-pulse motion-reduce:animate-none'

interface IncomeExpenseChartLoadingProps {
  /**
   * Tell screen readers the chart is loading. Off inside the full-page loader,
   * which already announces the whole report.
   */
  announce?: boolean
}

/** Placeholder for "Income vs expenses", laid out like IncomeExpenseChart. */
export function IncomeExpenseChartLoading({ announce = true }: IncomeExpenseChartLoadingProps) {
  return (
    <Card role={announce ? 'status' : undefined} className="flex flex-col p-5 tablet:p-6">
      {announce && <span className="sr-only">Loading income vs expenses…</span>}
      <h2 aria-hidden={announce || undefined} className="font-display text-section font-semibold text-ink">
        Income vs expenses
      </h2>
      <div aria-hidden="true" className={`mt-8 flex h-60 items-end border-b border-line desktop:h-auto desktop:min-h-60 desktop:flex-1 ${PULSE}`}>
        {BAR_HEIGHTS.map(([income, expenses], index) => (
          <div key={index} className="flex h-full flex-1 items-end justify-center gap-1.5 px-1">
            <div className="w-full max-w-8 rounded-t-[4px] bg-track" style={{ height: `${income}%` }} />
            <div className="w-full max-w-8 rounded-t-[4px] bg-track" style={{ height: `${expenses}%` }} />
          </div>
        ))}
      </div>
    </Card>
  )
}
