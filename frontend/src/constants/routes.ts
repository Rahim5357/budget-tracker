import type { RouteMeta } from '../types/navigation'

export const ROUTES = {
  dashboard: { path: '/', title: 'Dashboard' },
  transactions: { path: '/transactions', title: 'Transactions' },
  addTransaction: { path: '/transactions/new', title: 'Add transaction' },
  budgets: { path: '/budgets', title: 'Budgets' },
  reports: { path: '/reports', title: 'Reports' },
  settings: { path: '/settings', title: 'Settings' },
} as const satisfies Record<string, RouteMeta>

export type RouteKey = keyof typeof ROUTES

export const APP_NAME = 'Budget Tracker'

/** Where unknown URLs are sent. */
export const FALLBACK_ROUTE: RouteKey = 'dashboard'
