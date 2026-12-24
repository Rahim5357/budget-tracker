import { Card } from '../../../components/ui/Card'
import { Skeleton } from '../../../components/ui/Skeleton'

const LEGEND_WIDTHS = ['w-[85%]', 'w-full', 'w-[75%]', 'w-[90%]', 'w-[70%]', 'w-[80%]']
const PULSE = 'animate-pulse motion-reduce:animate-none'

interface SpendingDonutLoadingProps {
  /**
   * Tell screen readers the donut is loading. Off inside the full-page loader,
   * which already announces the whole report.
   */
  announce?: boolean
}

/** Placeholder for "Where the money went", laid out like SpendingDonut. */
export function SpendingDonutLoading({ announce = true }: SpendingDonutLoadingProps) {
  return (
    <Card role={announce ? 'status' : undefined} className="p-5 tablet:p-6">
      {announce && <span className="sr-only">Loading where the money went…</span>}
      <h2 aria-hidden={announce || undefined} className="font-display text-section font-semibold text-ink">
        Where the money went
      </h2>
      <div
        aria-hidden="true"
        className={`mt-6 flex flex-col items-center gap-6 tablet:flex-row desktop:flex-col min-[1440px]:flex-row ${PULSE}`}
      >
        <div className="size-44 shrink-0 rounded-full border-[24px] border-track" />
        <div className="flex w-full flex-col gap-3.5">
          {LEGEND_WIDTHS.map((width, index) => (
            <Skeleton key={index} className={`h-3 ${width}`} />
          ))}
        </div>
      </div>
    </Card>
  )
}
