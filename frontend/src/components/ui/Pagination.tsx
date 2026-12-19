import { cn } from '../../lib/cn'
import { getPageItems } from '../../lib/pagination'

interface PaginationProps {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
}

const ITEM_CLASSES =
  'inline-flex h-10 min-w-10 items-center justify-center rounded-control px-3 text-body font-medium transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
const IDLE_CLASSES = 'border border-input-border bg-card text-ink hover:bg-background'

export function Pagination({ page, pageCount, onPageChange }: PaginationProps) {
  if (pageCount <= 1) return null

  return (
    <nav aria-label="Pagination">
      <ul className="flex flex-wrap items-center gap-2">
        {page > 1 && (
          <li>
            <button type="button" className={cn(ITEM_CLASSES, IDLE_CLASSES)} onClick={() => onPageChange(page - 1)}>
              Previous
            </button>
          </li>
        )}
        {getPageItems(page, pageCount).map((item) =>
          typeof item === 'number' ? (
            <li key={item}>
              <button
                type="button"
                aria-label={`Page ${item}`}
                aria-current={item === page ? 'page' : undefined}
                className={cn(
                  ITEM_CLASSES,
                  item === page ? 'bg-primary font-semibold text-white' : IDLE_CLASSES,
                )}
                onClick={() => onPageChange(item)}
              >
                {item}
              </button>
            </li>
          ) : (
            <li key={item} aria-hidden="true" className="px-1 text-ink-muted">
              …
            </li>
          ),
        )}
        {page < pageCount && (
          <li>
            <button type="button" className={cn(ITEM_CLASSES, IDLE_CLASSES)} onClick={() => onPageChange(page + 1)}>
              Next
            </button>
          </li>
        )}
      </ul>
    </nav>
  )
}
