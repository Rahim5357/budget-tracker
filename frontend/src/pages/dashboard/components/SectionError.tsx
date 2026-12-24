import { Button } from '../../../components/ui/Button'

interface SectionErrorProps {
  /** "This chart didn’t load" */
  title: string
  onRetry: () => void
  isRetrying: boolean
}

/** Dashed box inside a card whose data failed to load; the rest of the page still shows. */
export function SectionError({ title, onRetry, isRetrying }: SectionErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-1 flex-col items-center justify-center gap-1 rounded-control border border-dashed border-danger/30 bg-danger-bg/50 px-4 py-10 text-center"
    >
      <p className="text-body font-semibold text-danger-text">{title}</p>
      <p className="text-body text-ink-muted">The rest of the page is up to date.</p>
      <Button variant="secondary" onClick={onRetry} disabled={isRetrying} className="mt-3 h-10 px-4">
        {isRetrying ? 'Retrying…' : 'Retry'}
      </Button>
    </div>
  )
}
