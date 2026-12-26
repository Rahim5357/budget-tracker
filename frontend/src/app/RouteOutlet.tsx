import { lazy } from 'react'
import type { RouteKey } from '../constants/routes'

// Each page is split into its own chunk and only downloaded when first visited.
const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage'))
const TransactionsPage = lazy(() => import('../pages/transactions/TransactionsPage'))
const AddTransactionPage = lazy(() => import('../pages/transactions/AddTransactionPage'))
const BudgetsPage = lazy(() => import('../pages/budgets/BudgetsPage'))
const ReportsPage = lazy(() => import('../pages/reports/ReportsPage'))
const SettingsPage = lazy(() => import('../pages/settings/SettingsPage'))

interface RouteOutletProps {
  routeKey: RouteKey
}

/** Renders the page for the matched route. Must sit inside a Suspense boundary. */
export function RouteOutlet({ routeKey }: RouteOutletProps) {
  switch (routeKey) {
    case 'transactions':
      return <TransactionsPage />
    case 'addTransaction':
      return <AddTransactionPage />
    case 'budgets':
      return <BudgetsPage />
    case 'reports':
      return <ReportsPage />
    case 'dashboard':
      return <DashboardPage />
    case 'settings':
      return <SettingsPage />
  }
}
