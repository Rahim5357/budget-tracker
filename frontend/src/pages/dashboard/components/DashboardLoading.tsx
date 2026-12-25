import { Card } from '../../../components/ui/Card'
import { Skeleton } from '../../../components/ui/Skeleton'
import { StatCardSkeleton } from '../../reports/components/ReportSummaryCardsLoading'
import { SKELETON_BAR_HEIGHTS, SKELETON_CATEGORY_ROWS, SKELETON_TRANSACTION_ROWS } from '../constants'

const PULSE = 'animate-pulse motion-reduce:animate-none'
/** Name and amount widths for the category rows, so they don't look identical. */
const CATEGORY_WIDTHS = [
  ['w-[15%]', 'w-[19%]'],
  ['w-[22%]', 'w-[17%]'],
  ['w-[13%]', 'w-[20%]'],
  ['w-[17%]', 'w-[16%]'],
  ['w-[12%]', 'w-[18%]'],
]

function SectionTitle({ children }: { children: string }) {
  return <h2 className="font-display text-section font-semibold text-ink">{children}</h2>
}

/** Placeholder rows for "Spending by category", here and while that card loads on its own. */
export function CategoryRowsLoading() {
  return (
    <div aria-hidden="true" className={`flex flex-col gap-5 ${PULSE}`}>
      {CATEGORY_WIDTHS.slice(0, SKELETON_CATEGORY_ROWS).map(([name, amount], index) => (
        <div key={index} className="flex flex-col gap-2.5">
          <div className="flex justify-between">
            <Skeleton className={`h-3 ${name}`} />
            <Skeleton className={`h-3 ${amount}`} />
          </div>
          <Skeleton className="h-2 w-full" />
        </div>
      ))}
    </div>
  )
}

/** Placeholder bars for "Monthly spending", here and while that chart loads on its own. */
export function ChartBarsLoading() {
  return (
    <div aria-hidden="true" className={`mt-6 flex min-h-60 flex-1 items-end gap-3 desktop:gap-4 ${PULSE}`}>
      {SKELETON_BAR_HEIGHTS.map((height, index) => (
        <div key={index} className="flex h-full flex-1 items-end justify-center">
          <div className="w-full max-w-14 rounded-t-[6px] bg-track" style={{ height: `${height}%` }} />
        </div>
      ))}
    </div>
  )
}

/** Placeholder for the header's month menu and Add transaction button. */
export function DashboardActionsLoading() {
  return (
    <div aria-hidden="true" className={`flex gap-3 ${PULSE}`}>
      <Skeleton shape="control" className="h-11 w-52 max-w-[45vw]" />
      <Skeleton shape="control" className="h-11 w-44" />
    </div>
  )
}

/** Placeholder for the subtitle line under the title. */
export function DashboardSubtitleLoading() {
  return <Skeleton className={`mt-2 h-4 w-80 max-w-full ${PULSE}`} />
}

/** Placeholder for the whole Dashboard while transactions and budgets load, laid out like the real thing. */
export function DashboardLoading() {
  return (
    <div role="status" className="flex flex-col gap-5">
      <span className="sr-only">Loading your dashboard…</span>

      <div aria-hidden="true" className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <StatCardSkeleton key={index} index={index} />
        ))}
      </div>

      <div aria-hidden="true" className="grid gap-5 desktop:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Card className="flex flex-col gap-5 p-5 tablet:p-6">
          <SectionTitle>Spending by category</SectionTitle>
          <CategoryRowsLoading />
        </Card>

        <Card className="flex flex-col p-5 tablet:p-6">
          <SectionTitle>Monthly spending</SectionTitle>
          <ChartBarsLoading />
        </Card>
      </div>

      <Card aria-hidden="true" className="flex flex-col gap-5 p-5 tablet:p-6">
        <SectionTitle>Recent transactions</SectionTitle>
        <div className={`flex flex-col gap-4 ${PULSE}`}>
          {Array.from({ length: SKELETON_TRANSACTION_ROWS }, (_, row) => (
            <div key={row} className="flex gap-6">
              <Skeleton className="h-3 flex-1" />
              <Skeleton className="h-3 flex-[6]" />
              <Skeleton className="h-3 flex-[2]" />
              <Skeleton className="h-3 flex-[1.2]" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
