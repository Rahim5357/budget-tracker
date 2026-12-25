import { endOfWeek, getMonthRange, parseIsoDate, startOfWeek, toIsoDate, type DateRange } from '../../../lib/date'
import { isIncome } from '../../../lib/transactionKind'
import type { Budget } from '../../../types/budget'
import type { Transaction } from '../../../types/transaction'
import type { BudgetPeriod, BudgetProgress, BudgetStatus } from '../types'

/** The week (Monday to Sunday), month, calendar quarter or year that `today` falls in. */
export function getPeriodRange(period: BudgetPeriod, today: string): DateRange {
  const date = parseIsoDate(today) ?? new Date()
  const year = date.getFullYear()

  switch (period) {
    case 'weekly':
      return { from: startOfWeek(today), to: endOfWeek(today) }
    case 'monthly':
      return getMonthRange(date)
    case 'quarterly': {
      const firstMonth = Math.floor(date.getMonth() / 3) * 3
      return {
        from: toIsoDate(new Date(year, firstMonth, 1)),
        to: toIsoDate(new Date(year, firstMonth + 3, 0)),
      }
    }
    case 'yearly':
      return { from: `${year}-01-01`, to: `${year}-12-31` }
  }
}

function sameCategory(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}

function getStatus(spent: number, limit: number, percent: number, alertPercent: number): BudgetStatus {
  // Compare in paise so float sums like 17999.999999 still count as exactly the limit
  const spentPaise = Math.round(spent * 100)
  const limitPaise = Math.round(limit * 100)
  if (spentPaise > limitPaise) return 'over'
  if (spentPaise === limitPaise) return 'full'
  return percent >= alertPercent ? 'near-limit' : 'on-track'
}

/** What has been spent against a budget in its current period, from the expenses in its category. */
export function getBudgetProgress(
  budget: Budget,
  transactions: readonly Transaction[],
  today: string,
): BudgetProgress {
  return getBudgetProgressInRange(budget, transactions, getPeriodRange(budget.period, today))
}

/** What has been spent against a budget between two dates, such as a month picked on the Dashboard. */
export function getBudgetProgressInRange(
  budget: Budget,
  transactions: readonly Transaction[],
  { from, to }: DateRange,
): BudgetProgress {
  const spent = transactions
    .filter(
      (transaction) =>
        !isIncome(transaction) &&
        sameCategory(transaction.category, budget.category) &&
        transaction.date >= from &&
        transaction.date <= to,
    )
    .reduce((total, transaction) => total + transaction.amount, 0)
  return toBudgetProgress(spent, budget.limit, budget.alertPercent)
}

/** Progress from what was spent and the limit, such as the figures GET /dashboard/spending-by-category sends. */
export function toBudgetProgress(spent: number, limit: number, alertPercent: number): BudgetProgress {
  const percent = limit > 0 ? (spent / limit) * 100 : 0
  return { spent, left: limit - spent, percent, status: getStatus(spent, limit, percent, alertPercent) }
}

export interface BudgetTotals {
  budgeted: number
  spent: number
  left: number
  percent: number
}

/** All budgets together, each over its own current period. */
export function getBudgetTotals(budgets: readonly Budget[], progress: readonly BudgetProgress[]): BudgetTotals {
  const budgeted = budgets.reduce((total, budget) => total + budget.limit, 0)
  const spent = progress.reduce((total, item) => total + item.spent, 0)
  return {
    budgeted,
    spent,
    left: budgeted - spent,
    percent: budgeted > 0 ? (spent / budgeted) * 100 : 0,
  }
}
