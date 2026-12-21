import { lazy } from 'react'
import { ROUTES, type RouteKey } from '../constants/routes'

// Each page is split into its own chunk and only downloaded when first visited.
const TransactionsPage = lazy(() => import('../pages/transactions/TransactionsPage'))
const AddTransactionPage = lazy(() => import('../pages/transactions/AddTransactionPage'))
const BudgetsPage = lazy(() => import('../pages/budgets/BudgetsPage'))
const ComingSoonPage = lazy(() => import('../pages/ComingSoonPage'))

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
    case 'dashboard':
    case 'reports':
    case 'settings':
      return <ComingSoonPage title={ROUTES[routeKey].title} />
  }
}
