import { Card } from '../../../components/ui/Card'
import { Skeleton } from '../../../components/ui/Skeleton'
import { SKELETON_TABLE_ROWS } from '../constants'

const STAT_WIDTHS = [
  ['w-[38%]', 'w-[60%]', 'w-[43%]'],
  ['w-[34%]', 'w-[56%]', 'w-[47%]'],
  ['w-[36%]', 'w-[53%]', 'w-[34%]'],
  ['w-[41%]', 'w-[50%]', 'w-[55%]'],
]
/** Income and expense heights for the placeholder bars, as shares of the chart. */
const BAR_HEIGHTS = [
  [100, 56],
  [100, 64],
  [100, 60],
  [100, 73],
  [100, 68],
  [100, 55],
]
const LEGEND_WIDTHS = ['w-[85%]', 'w-full', 'w-[75%]', 'w-[90%]', 'w-[70%]', 'w-[80%]']
const PULSE = 'animate-pulse motion-reduce:animate-none'

/** Placeholder for the whole report while transactions load, laid out like the real thing. */
export function ReportsLoading() {
  return (
    <div role="status" className="flex flex-col gap-5">
      <span className="sr-only">Loading your report…</span>

      <div aria-hidden="true" className={`grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4 ${PULSE}`}>
        {STAT_WIDTHS.map(([label, value, detail], index) => (
          <Card key={index} className="flex flex-col gap-3 p-5">
            <Skeleton className={`h-3 ${label}`} />
            <Skeleton shape="control" className={`h-8 ${value}`} />
            <Skeleton className={`h-3 ${detail}`} />
          </Card>
        ))}
      </div>

      <div aria-hidden="true" className="grid gap-5 desktop:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card className="p-5 tablet:p-6">
          <h2 className="font-display text-section font-semibold text-ink">Income vs expenses</h2>
          <div className={`mt-8 flex h-60 items-end border-b border-line ${PULSE}`}>
            {BAR_HEIGHTS.map(([income, expenses], index) => (
              <div key={index} className="flex h-full flex-1 items-end justify-center gap-1.5 px-1">
                <div className="w-full max-w-8 rounded-t-[4px] bg-track" style={{ height: `${income}%` }} />
                <div className="w-full max-w-8 rounded-t-[4px] bg-track" style={{ height: `${expenses}%` }} />
              </div>
            ))}
          </div>
        </Card>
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

      <Card aria-hidden="true" className="p-5 tablet:p-6">
        <h2 className="font-display text-section font-semibold text-ink">Month by month</h2>
        <div className={`mt-6 flex flex-col gap-6 ${PULSE}`}>
          {Array.from({ length: SKELETON_TABLE_ROWS }, (_, row) => (
            <div key={row} className="flex gap-6">
              <Skeleton className="h-3 flex-[3]" />
              <Skeleton className="h-3 flex-1" />
              <Skeleton className="h-3 flex-1" />
              <Skeleton className="h-3 flex-1" />
              <Skeleton className="h-3 flex-[0.6]" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
