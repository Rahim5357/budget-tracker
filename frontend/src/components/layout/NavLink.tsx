import { cn } from '../../lib/cn'
import { Link } from '../../router/Link'
import type { NavItem } from '../../types/navigation'

/** How the current URL relates to a nav item: its own page, a page inside its section, or neither. */
export type NavMatch = 'page' | 'section' | null

interface NavLinkProps {
  item: NavItem
  match: NavMatch
}

export function NavLink({ item, match }: NavLinkProps) {
  const { icon: Icon, label, path } = item
  const isActive = match !== null

  return (
    <Link
      to={path}
      aria-current={match === 'page' ? 'page' : match === 'section' ? 'true' : undefined}
      className={cn(
        'flex h-11 shrink-0 items-center gap-3 rounded-nav px-3 text-body whitespace-nowrap transition-colors',
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary',
        isActive
          ? 'bg-primary-tint font-semibold text-primary'
          : 'font-medium text-ink-secondary hover:bg-track/60 hover:text-ink',
      )}
    >
      <Icon className="size-5 shrink-0" />
      {label}
    </Link>
  )
}
