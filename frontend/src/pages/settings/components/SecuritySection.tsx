import { Button } from '../../../components/ui/Button'
import { SettingRow, SettingsCard } from './SettingsCard'

const ROW_BUTTON_CLASSES = 'h-10 shrink-0 px-4'

/** Password, two-step sign-in, export and delete. UI only: the buttons don't do anything yet. */
export function SecuritySection({ id }: { id: string }) {
  return (
    <SettingsCard id={id} title="Security & data">
      <ul className="divide-y divide-line">
        <SettingRow title="Password" description="Last changed 3 months ago">
          {(titleId) => (
            <Button variant="secondary" aria-describedby={titleId} className={ROW_BUTTON_CLASSES}>
              Change
            </Button>
          )}
        </SettingRow>
        <SettingRow title="Two-step sign-in" description="Ask for a code from your phone when signing in">
          {(titleId) => (
            <Button variant="secondary" aria-describedby={titleId} className={ROW_BUTTON_CLASSES}>
              Turn on
            </Button>
          )}
        </SettingRow>
        <SettingRow title="Export all data" description="Every transaction and budget as CSV">
          {(titleId) => (
            <Button variant="secondary" aria-describedby={titleId} className={ROW_BUTTON_CLASSES}>
              Export
            </Button>
          )}
        </SettingRow>
        <SettingRow title="Delete account" description="Removes all your data. This can’t be undone." danger>
          {(titleId, descriptionId) => (
            <Button variant="danger" aria-describedby={`${titleId} ${descriptionId}`} className={ROW_BUTTON_CLASSES}>
              Delete
            </Button>
          )}
        </SettingRow>
      </ul>
    </SettingsCard>
  )
}
