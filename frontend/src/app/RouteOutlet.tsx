import { lazy } from 'react'
import { ROUTES, type RouteKey } from '../constants/routes'

// Each page is split into its own chunk and only downloaded when first visited.
const TransactionsPage = lazy(() => import('../pages/transactions/TransactionsPage'))
const ComingSoonPage = lazy(() => import('../pages/ComingSoonPage'))

interface RouteOutletProps {
  routeKey: RouteKey
}

/** Renders the page for the matched route. Must sit inside a Suspense boundary. */
export function RouteOutlet({ routeKey }: RouteOutletProps) {
  switch (routeKey) {
    case 'transactions':
      return <TransactionsPage />
    case 'dashboard':
    case 'budgets':
    case 'reports':
    case 'settings':
      return <ComingSoonPage title={ROUTES[routeKey].title} />
  }
}
