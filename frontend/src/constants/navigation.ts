import {
  BarChartIcon,
  LayoutGridIcon,
  ListIcon,
  PieClockIcon,
  SettingsIcon,
} from '../components/icons'
import type { NavItem } from '../types/navigation'
import { ROUTES } from './routes'

export const NAV_ITEMS: readonly NavItem[] = [
  { path: ROUTES.dashboard.path, label: ROUTES.dashboard.title, icon: LayoutGridIcon },
  { path: ROUTES.transactions.path, label: ROUTES.transactions.title, icon: ListIcon },
  { path: ROUTES.budgets.path, label: ROUTES.budgets.title, icon: PieClockIcon },
  { path: ROUTES.reports.path, label: ROUTES.reports.title, icon: BarChartIcon },
  { path: ROUTES.settings.path, label: ROUTES.settings.title, icon: SettingsIcon },
]
