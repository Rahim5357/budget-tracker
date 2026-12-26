import { useState } from 'react'
import { Switch } from '../../../components/ui/Switch'
import { NOTIFICATION_SETTINGS } from '../constants'
import { SettingRow, SettingsCard } from './SettingsCard'

function initialState(): Record<string, boolean> {
  return Object.fromEntries(NOTIFICATION_SETTINGS.map((setting) => [setting.id, setting.defaultOn]))
}

/** Which alerts to get. UI only: the toggles move, but nothing is saved or sent yet. */
export function NotificationsSection({ id }: { id: string }) {
  const [enabled, setEnabled] = useState(initialState)

  return (
    <SettingsCard id={id} title="Notifications">
      <ul className="divide-y divide-line">
        {NOTIFICATION_SETTINGS.map((setting) => (
          <SettingRow key={setting.id} title={setting.title} description={setting.description}>
            {(titleId, descriptionId) => (
              <Switch
                checked={enabled[setting.id] ?? false}
                onCheckedChange={(checked) => setEnabled((current) => ({ ...current, [setting.id]: checked }))}
                labelledBy={titleId}
                describedBy={descriptionId}
              />
            )}
          </SettingRow>
        ))}
      </ul>
    </SettingsCard>
  )
}
