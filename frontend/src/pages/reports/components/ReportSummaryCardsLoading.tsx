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

interface ReportSummaryCardsLoadingProps {
  /**
   * Tell screen readers the totals are loading. Off inside the full-page loader,
   * which already announces the whole report.
   */
  announce?: boolean
}

/** Placeholder for the four summary cards, laid out like ReportSummaryCards. */
export function ReportSummaryCardsLoading({ announce = true }: ReportSummaryCardsLoadingProps) {
  const cards = (
    <div aria-hidden="true" className={`grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4 ${PULSE}`}>
      {STAT_WIDTHS.map(([label, value, detail], index) => (
        <Card key={index} className="flex flex-col gap-3 p-5">
          <Skeleton className={`h-3 ${label}`} />
          <Skeleton shape="control" className={`h-8 ${value}`} />
          <Skeleton className={`h-3 ${detail}`} />
        </Card>
      ))}
    </div>
  )

  if (!announce) return cards
  return (
    <div role="status">
      <span className="sr-only">Loading totals…</span>
      {cards}
    </div>
  )
}
