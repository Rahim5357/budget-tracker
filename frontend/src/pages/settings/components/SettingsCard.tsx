import { useId, type ReactNode } from 'react'
import { Card } from '../../../components/ui/Card'
import { cn } from '../../../lib/cn'

interface SettingsCardProps {
  /** Element id the side menu scrolls to. */
  id: string
  title: string
  /** A button beside the title, such as "Add category". */
  action?: ReactNode
  /** Turn off clipping when the card holds a popup, such as the Currency menu. */
  clip?: boolean
  children: ReactNode
}

/** One section of the Settings screen: a card with a title. */
export function SettingsCard({ id, title, action, clip, children }: SettingsCardProps) {
  const headingId = useId()
  return (
    <Card id={id} aria-labelledby={headingId} clip={clip} className="scroll-mt-6 p-5 tablet:p-6">
      <div className="flex min-h-10 items-center justify-between gap-3">
        <h2 id={headingId} className="font-display text-section font-semibold text-ink">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </Card>
  )
}

interface SettingRowProps {
  title: string
  description: string
  /** Red title, for a destructive action such as Delete account. */
  danger?: boolean
  /** Renders the control, given the ids of the title and description, for its aria attributes. */
  children: (titleId: string, descriptionId: string) => ReactNode
}

/** A setting's title and one-line description, with its control on the right. */
export function SettingRow({ title, description, danger = false, children }: SettingRowProps) {
  const id = useId()
  const titleId = `${id}-title`
  const descriptionId = `${id}-description`
  return (
    <li className="flex items-center justify-between gap-4 py-4 first:pt-3 last:pb-0">
      <div className="min-w-0">
        <p id={titleId} className={cn('text-body font-medium', danger ? 'text-danger' : 'text-ink')}>
          {title}
        </p>
        <p id={descriptionId} className="text-helper text-ink-muted">
          {description}
        </p>
      </div>
      {children(titleId, descriptionId)}
    </li>
  )
}
