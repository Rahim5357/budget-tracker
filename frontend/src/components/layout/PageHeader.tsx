import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  /** Small capitals above the title, such as "Dashboard". */
  eyebrow?: string
  /** Text under the title; a node lets the caller show a skeleton while it loads. */
  subtitle?: ReactNode
  /** Buttons aligned to the right of the title. */
  actions?: ReactNode
  /** A link shown above the title, such as "Back to transactions". */
  backLink?: ReactNode
}

export function PageHeader({ title, eyebrow, subtitle, actions, backLink }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {backLink && <div className="mb-4">{backLink}</div>}
        {eyebrow && <p className="mb-1.5 text-table-head font-semibold tracking-wide text-ink-muted uppercase">{eyebrow}</p>}
        <h1 className="font-display text-page-title font-semibold text-ink">{title}</h1>
        {subtitle && <div className="mt-1 text-body text-ink-muted">{subtitle}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  )
}
