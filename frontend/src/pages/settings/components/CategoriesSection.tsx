import { PencilIcon, PlusIcon, TrashIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { IconButton } from '../../../components/ui/IconButton'
import { cn } from '../../../lib/cn'
import { SETTINGS_CATEGORIES } from '../constants'
import { SettingsCard } from './SettingsCard'

/** Every category with its type. UI only: Add, edit and delete don't do anything yet. */
export function CategoriesSection({ id }: { id: string }) {
  return (
    <SettingsCard
      id={id}
      title="Categories"
      action={
        <Button variant="secondary" icon={PlusIcon} className="h-10 px-4">
          Add category
        </Button>
      }
    >
      <ul className="mt-3 divide-y divide-line">
        {SETTINGS_CATEGORIES.map((category) => (
          <li key={category.name} className="flex items-center gap-3 py-4 last:pb-0">
            <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-full', category.dotClass)} />
            <span className="min-w-0 flex-1 truncate text-body font-medium text-ink">{category.name}</span>
            <span className="text-[0.875rem] leading-5 text-ink-muted">{category.type}</span>
            <div className="flex items-center gap-2">
              <IconButton icon={PencilIcon} label={`Edit ${category.name}`} />
              <IconButton icon={TrashIcon} label={`Delete ${category.name}`} tone="danger" />
            </div>
          </li>
        ))}
      </ul>
    </SettingsCard>
  )
}
