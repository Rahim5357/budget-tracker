import { AlertCircleIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'

interface SectionErrorCardProps {
  /** The section's heading, such as "Income vs expenses". */
  title: string
  onRetry: () => void
  isRetrying: boolean
}

/** One section of the report couldn't load; the rest of the page still shows. */
export function SectionErrorCard({ title, onRetry, isRetrying }: SectionErrorCardProps) {
  return (
    <Card role="alert" className="flex flex-col gap-4 p-5 break-inside-avoid tablet:p-6">
      <h2 className="font-display text-section font-semibold text-ink">{title}</h2>
      <div className="flex flex-col items-start gap-4 tablet:flex-row tablet:items-center tablet:justify-between">
        <p className="flex items-center gap-2.5 text-body text-ink-secondary">
          <AlertCircleIcon className="size-5 shrink-0 text-danger" strokeWidth={2} />
          Couldn’t load this section. Your data is safe — nothing was lost.
        </p>
        <Button variant="secondary" onClick={onRetry} disabled={isRetrying}>
          {isRetrying ? 'Trying again…' : 'Try again'}
        </Button>
      </div>
    </Card>
  )
}
