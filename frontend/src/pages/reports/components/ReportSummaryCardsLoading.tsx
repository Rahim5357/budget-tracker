import { Card } from '../../../components/ui/Card'
import { Skeleton } from '../../../components/ui/Skeleton'

/** Label, value and detail widths for each card, so the placeholders don't look identical. */
const STAT_WIDTHS = [
  ['w-[38%]', 'w-[60%]', 'w-[43%]'],
  ['w-[34%]', 'w-[56%]', 'w-[47%]'],
  ['w-[36%]', 'w-[53%]', 'w-[34%]'],
  ['w-[41%]', 'w-[50%]', 'w-[55%]'],
]
const PULSE = 'animate-pulse motion-reduce:animate-none'

interface StatCardSkeletonProps {
  /** Which of the four cards it stands in for (0–3); picks its placeholder widths. */
  index: number
  /**
   * What screen readers hear, such as "Loading total income…". Leave it out where
   * a surrounding loader already announces the loading.
   */
  announce?: string
}

/** Placeholder for one summary card, laid out like StatCard. */
export function StatCardSkeleton({ index, announce }: StatCardSkeletonProps) {
  const [label, value, detail] = STAT_WIDTHS[index % STAT_WIDTHS.length]
  return (
    <Card role={announce ? 'status' : undefined} className="flex flex-col gap-3 p-5">
      {announce && <span className="sr-only">{announce}</span>}
      <div aria-hidden="true" className={`flex flex-col gap-3 ${PULSE}`}>
        <Skeleton className={`h-3 ${label}`} />
        <Skeleton shape="control" className={`h-8 ${value}`} />
        <Skeleton className={`h-3 ${detail}`} />
      </div>
    </Card>
  )
}

/** Placeholder for all four summary cards, used inside the full-page loader. */
export function ReportSummaryCardsLoading() {
  return (
    <div aria-hidden="true" className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
      {STAT_WIDTHS.map((_, index) => (
        <StatCardSkeleton key={index} index={index} />
      ))}
    </div>
  )
}
