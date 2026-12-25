import type { Budget } from '../../types/budget'
import type { Transaction } from '../../types/transaction'
import type { BudgetProgress } from '../budgets/types'

/** A monthly budget with what was spent against it in the chosen month. */
export interface CategorySpending {
  budget: Budget
  progress: BudgetProgress
}

/** One row of "Spending by category": a monthly budget and what has been spent of it. */
export interface CategorySpendingRow {
  /** The budget's id. */
  id: string
  category: string
  limit: number
  progress: BudgetProgress
}

/** All monthly budgets together for the chosen month. */
export interface BudgetOverview {
  limit: number
  spent: number
  /** Limit minus spent; negative once over. */
  left: number
  /** Share of the limit spent, as a percentage. Can pass 100. */
  percent: number
}

/** One bar of "Monthly spending". */
export interface MonthSpending {
  /** YYYY-MM-DD of the first day of the month. */
  from: string
  /** "Dec" */
  shortLabel: string
  /** "December 2026" */
  label: string
  expenses: number
  /** True for the month picked in the header. */
  isSelected: boolean
}

export type BudgetAlertTone = 'danger' | 'warning'

/** A budget at or past its alert level in the chosen month. */
export interface BudgetAlert {
  id: string
  tone: BudgetAlertTone
  /** "Shopping is over budget" */
  title: string
  /** "₹1,650 over the ₹6,000 limit" */
  detail: string
}

/** A figure from the Dashboard API (GET /dashboard/...), which covers the current month only. */
export interface LiveFigure<T> {
  /** Undefined while it loads, or when the first load failed. */
  data: T | undefined
  isError: boolean
  onRetry: () => void
  isRetrying: boolean
}

/** Everything the Dashboard shows for one month, worked out from transactions and budgets. */
export interface DashboardSummary {
  /** YYYY-MM-DD of the first day of the chosen month. */
  from: string
  /** YYYY-MM-DD of the last day shown: today in the current month, else the month's end. */
  to: string
  /** True when the chosen month holds today, so its figures are still filling up. */
  isCurrentMonth: boolean
  /** "December" */
  monthName: string
  income: number
  /** The latest income in the month, for "Salary credited 1 Dec". */
  latestIncome: Transaction | null
  incomeCount: number
  expenses: number
  /** Spending in the month before, for the comparison under "Spent this month". */
  previousExpenses: number
  /** "November" */
  previousMonthName: string
  /** Income minus expenses. */
  saved: number
  /** Monthly budgets, biggest limit first. */
  categories: CategorySpending[]
  /** Null when there are no monthly budgets. */
  budget: BudgetOverview | null
  /** The six months up to and including the chosen one, oldest first. */
  months: MonthSpending[]
  /** The latest transactions in the month, newest first. */
  recent: Transaction[]
  /** Over budget first, then the fullest. */
  alerts: BudgetAlert[]
}
