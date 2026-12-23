import { Card } from '../../../components/ui/Card'
import { Skeleton } from '../../../components/ui/Skeleton'
import { SKELETON_TABLE_ROWS } from '../constants'

const PULSE = 'animate-pulse motion-reduce:animate-none'

interface ReportTableLoadingProps {
  /** "Month by month" or "Week by week", like the real table's heading. */
  title?: string
  /**
   * Tell screen readers the table is loading. Off inside the full-page loader,
   * which already announces the whole report.
   */
  announce?: boolean
}

/** Placeholder for the month-by-month table, laid out like ReportTable. */
export function ReportTableLoading({ title = 'Month by month', announce = true }: ReportTableLoadingProps) {
  return (
    <Card role={announce ? 'status' : undefined} className="p-5 tablet:p-6">
      {announce && <span className="sr-only">Loading {title.toLowerCase()}…</span>}
      <h2 aria-hidden={announce || undefined} className="font-display text-section font-semibold text-ink">
        {title}
      </h2>
      <div aria-hidden="true" className={`mt-6 flex flex-col gap-6 ${PULSE}`}>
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
  )
}
