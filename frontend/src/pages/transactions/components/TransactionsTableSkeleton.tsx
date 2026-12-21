import { Card } from '../../../components/ui/Card'

const PLACEHOLDER_ROWS = 5

/** Shown while the transactions request is in flight. */
export function TransactionsTableSkeleton() {
  return (
    <Card role="status" aria-live="polite">
      <span className="sr-only">Loading transactions…</span>
      <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
        <div className="h-11 bg-background/60" />
        {Array.from({ length: PLACEHOLDER_ROWS }, (_, index) => (
          <div key={index} className="flex items-center gap-6 border-t border-line px-5 py-4">
            <div className="h-3.5 w-20 rounded-nav bg-track" />
            <div className="h-3.5 flex-1 rounded-nav bg-track" />
            <div className="h-3.5 w-24 rounded-nav bg-track" />
            <div className="h-3.5 w-16 rounded-nav bg-track" />
          </div>
        ))}
      </div>
    </Card>
  )
}
