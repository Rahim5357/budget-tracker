import { cn } from '../../../lib/cn'
import { SETTINGS_SECTIONS } from '../constants'
import type { SettingsSectionId } from '../types'

interface SettingsNavProps {
  active: SettingsSectionId
  onSelect: (id: SettingsSectionId) => void
}

/** Jumps to a section of the page. A column on desktop, a scrolling row below that. */
export function SettingsNav({ active, onSelect }: SettingsNavProps) {
  return (
    <nav aria-label="Settings sections">
      <ul className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 desktop:mx-0 desktop:flex-col desktop:overflow-visible desktop:p-0">
        {SETTINGS_SECTIONS.map((section) => {
          const isActive = section.id === active
          return (
            <li key={section.id} className="shrink-0">
              <button
                type="button"
                aria-current={isActive ? 'true' : undefined}
                onClick={() => onSelect(section.id)}
                className={cn(
                  'w-full rounded-control border px-3.5 py-2.5 text-left text-body whitespace-nowrap transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary',
                  isActive
                    ? 'border-line bg-card font-semibold text-ink'
                    : 'border-transparent text-ink-secondary hover:bg-card/60 hover:text-ink',
                )}
              >
                {section.label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
