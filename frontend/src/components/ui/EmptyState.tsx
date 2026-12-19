import { useId, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

type EmptyStateSize = 'lg' | 'md'

interface EmptyStateProps {
  title: string
  description: ReactNode
  /** Illustration or icon shown above the title. Should be decorative. */
  media?: ReactNode
  /** Buttons or links the person can take next. */
  actions?: ReactNode
  /** Small print under the actions. */
  footnote?: ReactNode
  size?: EmptyStateSize
  className?: string
}

const TITLE_CLASSES: Record<EmptyStateSize, string> = {
  lg: 'font-display text-empty-title font-semibold',
  md: 'text-[1rem] leading-6 font-semibold',
}

const DESCRIPTION_CLASSES: Record<EmptyStateSize, string> = {
  lg: 'mt-2 max-w-[25rem] text-body text-ink-muted',
  md: 'mt-1 max-w-[19rem] text-[0.875rem] leading-[1.5] text-ink-muted',
}

/** Centred message shown when there is nothing to list yet, with a next step. */
export function EmptyState({
  title,
  description,
  media,
  actions,
  footnote,
  size = 'md',
  className,
}: EmptyStateProps) {
  const titleId = useId()

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      className={cn('flex flex-col items-center text-center', className)}
    >
      {media && <div className={size === 'lg' ? 'mb-7' : 'mb-4'}>{media}</div>}
      <h2 id={titleId} className={cn('text-ink', TITLE_CLASSES[size])}>
        {title}
      </h2>
      <p className={DESCRIPTION_CLASSES[size]}>{description}</p>
      {actions && (
        <div
          className={cn(
            'flex flex-wrap items-center justify-center gap-3',
            size === 'lg' ? 'mt-7' : 'mt-5',
          )}
        >
          {actions}
        </div>
      )}
      {footnote && <p className="mt-5 text-helper text-ink-muted">{footnote}</p>}
    </div>
  )
}
