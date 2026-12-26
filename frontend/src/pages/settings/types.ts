export type SettingsSectionId = 'profile' | 'categories' | 'notifications' | 'security'

/** One row of the Categories section. */
export interface SettingsCategory {
  name: string
  type: 'Expense' | 'Income'
  /** Tailwind background class for the colour dot, such as "bg-chart-3". */
  dotClass: string
}

/** One toggle in the Notifications section. */
export interface NotificationSetting {
  id: string
  title: string
  description: string
  /** Whether the toggle starts on. */
  defaultOn: boolean
}
