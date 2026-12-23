import { NAV_ITEMS } from '../../constants/navigation'
import { AppLogo } from './AppLogo'
import { NavLink, type NavMatch } from './NavLink'

interface SidebarProps {
  activePath: string
}

/**
 * Side menu from tablet up; on phones it sits above the content
 * with the links in a row that scrolls sideways.
 */
/** "page" on the item's own route, "section" on a page under it (such as /transactions/new). */
function getNavMatch(itemPath: string, activePath: string): NavMatch {
  if (itemPath === activePath) return 'page'
  if (itemPath !== '/' && activePath.startsWith(`${itemPath}/`)) return 'section'
  return null
}

export function Sidebar({ activePath }: SidebarProps) {
  return (
    <aside className="print:hidden border-b border-line bg-card px-4 pt-4 pb-2 tablet:sticky tablet:top-0 tablet:h-dvh tablet:w-55 tablet:shrink-0 tablet:overflow-y-auto tablet:border-r tablet:border-b-0 tablet:py-6">
      <div className="px-1">
        <AppLogo />
      </div>
      <nav aria-label="Main" className="-mx-4 mt-3 tablet:mx-0 tablet:mt-7">
        <ul className="flex gap-1 overflow-x-auto px-4 pb-2 tablet:flex-col tablet:overflow-visible tablet:px-0 tablet:pb-0">
          {NAV_ITEMS.map((item) => (
            <li key={item.path}>
              <NavLink item={item} match={getNavMatch(item.path, activePath)} />
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
