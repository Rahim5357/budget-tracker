import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  subtitle?: string
  /** Buttons aligned to the right of the title. */
  actions?: ReactNode
  /** A link shown above the title, such as "Back to transactions". */
  backLink?: ReactNode
}

export function PageHeader({ title, subtitle, actions, backLink }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {backLink && <div className="mb-4">{backLink}</div>}
        <h1 className="font-display text-page-title font-semibold text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-body text-ink-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  )
}
