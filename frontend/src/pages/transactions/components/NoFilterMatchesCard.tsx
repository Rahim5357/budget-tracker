import { ZoomOutIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Chip } from '../../../components/ui/Chip'
import { EmptyState } from '../../../components/ui/EmptyState'
import type { ActiveFilter } from '../types'

interface NoFilterMatchesCardProps {
  filters: readonly ActiveFilter[]
  onClearFilters: () => void
}

export function NoFilterMatchesCard({ filters, onClearFilters }: NoFilterMatchesCardProps) {
  const hasFilters = filters.length > 0

  return (
    <Card className="flex flex-1 flex-col">
      {hasFilters && (
        <ul aria-label="Applied filters" className="flex flex-wrap gap-2 border-b border-line px-4 py-3.5 tablet:px-5">
          {filters.map((filter) => (
            <li key={filter.kind} className="max-w-full">
              <Chip>{filter.label}</Chip>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-1 items-center justify-center px-5 py-10 tablet:py-12">
        <EmptyState
          media={<ZoomOutIcon className="size-8 text-ink-muted" />}
          title="No matches for these filters"
          description="Try a different word or a wider date range."
          actions={
            <Button variant="secondary" onClick={onClearFilters} disabled={!hasFilters}>
              Clear filters
            </Button>
          }
        />
      </div>
    </Card>
  )
}
