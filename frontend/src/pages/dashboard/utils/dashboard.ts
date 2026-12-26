import type { SelectOption } from '../../../components/ui/Select'
import { addMonths, getMonthRange, parseIsoDate, toIsoDate } from '../../../lib/date'
import { formatCurrency } from '../../../lib/format'
import { isIncome } from '../../../lib/transactionKind'
import type { Budget } from '../../../types/budget'
import type { Transaction } from '../../../types/transaction'
import { getBudgetProgressInRange } from '../../budgets/utils/budgetProgress'
import { CHART_MONTH_COUNT, MONTH_OPTION_COUNT, RECENT_TRANSACTION_COUNT } from '../constants'
import type { BudgetAlert, BudgetOverview, CategorySpendingRow, DashboardSummary, MonthSpending } from '../types'

const LOCALE = 'en-IN'
const shortMonth = new Intl.DateTimeFormat(LOCALE, { month: 'short' })
const longMonth = new Intl.DateTimeFormat(LOCALE, { month: 'long' })
const longMonthYear = new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric' })
const shortMonthYear = new Intl.DateTimeFormat(LOCALE, { month: 'short', year: 'numeric' })

function roundToPaise(amount: number): number {
  return Math.round(amount * 100) / 100
}

function isInRange(isoDate: string, from: string, to: string): boolean {
  return isoDate >= from && isoDate <= to
}

/** First day of the month `months` away from the month that `isoDate` falls in. */
function shiftMonth(isoDate: string, months: number): Date {
  const date = parseIsoDate(isoDate) ?? new Date()
  return new Date(date.getFullYear(), date.getMonth() + months, 1)
}

/** YYYY-MM-01 of the month that `isoDate` falls in. */
export function getMonthStart(isoDate: string): string {
  return toIsoDate(shiftMonth(isoDate, 0))
}

/** The month menu: this month and the eleven before it, newest first, as "December 2026". */
export function getMonthOptions(today: string): SelectOption[] {
  return Array.from({ length: MONTH_OPTION_COUNT }, (_, index) => {
    const first = shiftMonth(today, -index)
    return { value: toIsoDate(first), label: longMonthYear.format(first) }
  })
}

function sumExpenses(transactions: readonly Transaction[], from: string, to: string): number {
  return roundToPaise(
    transactions
      .filter((transaction) => !isIncome(transaction) && isInRange(transaction.date, from, to))
      .reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0),
  )
}

/** One bar of "Monthly spending": the month starting `from`, picked out when it is `selectedMonth`. */
export function toMonthSpending(from: string, expenses: number, selectedMonth: string): MonthSpending {
  const first = parseIsoDate(from) ?? new Date()
  return {
    from,
    shortLabel: shortMonth.format(first),
    label: longMonthYear.format(first),
    expenses,
    isSelected: from === selectedMonth,
  }
}

function getMonthSpending(transactions: readonly Transaction[], monthStart: string): MonthSpending[] {
  return Array.from({ length: CHART_MONTH_COUNT }, (_, index) => {
    const { from, to } = getMonthRange(shiftMonth(monthStart, index - (CHART_MONTH_COUNT - 1)))
    return toMonthSpending(from, sumExpenses(transactions, from, to), monthStart)
  })
}

/** All monthly budgets added together, for Budget remaining and the subtitle; null without any. */
export function getBudgetOverview(rows: readonly CategorySpendingRow[]): BudgetOverview | null {
  if (rows.length === 0) return null
  const limit = roundToPaise(rows.reduce((sum, row) => sum + row.limit, 0))
  const spent = roundToPaise(rows.reduce((sum, { progress }) => sum + progress.spent, 0))
  return { limit, spent, left: roundToPaise(limit - spent), percent: limit > 0 ? (spent / limit) * 100 : 0 }
}

function pluralDays(days: number): string {
  return days === 1 ? '1 day' : `${days} days`
}

/** Budgets at or past their alert level: over budget first, then the fullest (by share of the limit). */
/** Budgets over, full or past their alert level, over first, then the fullest. */
export function getBudgetAlerts(rows: readonly CategorySpendingRow[], daysLeft: number | null): BudgetAlert[] {
  return rows
    .filter(({ progress }) => progress.status !== 'on-track')
    .sort((a, b) => {
      const aOver = a.progress.status === 'over' ? 1 : 0
      const bOver = b.progress.status === 'over' ? 1 : 0
      return bOver - aOver || b.progress.percent - a.progress.percent
    })
    .map(({ id, category, limit: limitAmount, progress }): BudgetAlert => {
      const limit = formatCurrency(limitAmount)
      if (progress.status === 'over') {
        return {
          id,
          tone: 'danger',
          title: `${category} is over budget`,
          detail: `${formatCurrency(roundToPaise(-progress.left))} over the ${limit} limit`,
        }
      }
      if (progress.status === 'full') {
        return { id, tone: 'warning', title: `${category} has hit its limit`, detail: `Nothing left of ${limit}` }
      }
      const left = formatCurrency(roundToPaise(progress.left))
      return {
        id,
        tone: 'warning',
        title: `${category} at ${Math.round(progress.percent)}%`,
        detail: daysLeft ? `${left} left for ${pluralDays(daysLeft)}` : `${left} left of ${limit}`,
      }
    })
}

/**
 * Everything the Dashboard shows for the month starting `monthStart`. Spending by category and the
 * alerts use monthly budgets only, since other periods don't line up with a calendar month.
 */
export function buildDashboard(
  transactions: readonly Transaction[],
  budgets: readonly Budget[],
  monthStart: string,
  today: string,
): DashboardSummary {
  const first = parseIsoDate(monthStart) ?? new Date()
  const monthRange = getMonthRange(first)
  const isCurrentMonth = isInRange(today, monthRange.from, monthRange.to)
  const from = monthRange.from
  const to = isCurrentMonth ? today : monthRange.to

  const inMonth = transactions.filter((transaction) => isInRange(transaction.date, monthRange.from, monthRange.to))
  const incomes = inMonth.filter(isIncome)
  const income = roundToPaise(incomes.reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0))
  const expenses = sumExpenses(inMonth, monthRange.from, monthRange.to)

  const previousFirst = shiftMonth(monthStart, -1)
  const previousRange = getMonthRange(previousFirst)

  const categories = budgets
    .filter((budget) => budget.period === 'monthly')
    .map((budget) => ({ budget, progress: getBudgetProgressInRange(budget, transactions, monthRange) }))
    .sort((a, b) => b.budget.limit - a.budget.limit)

  const lastDay = parseIsoDate(monthRange.to)?.getDate() ?? 0
  const todayDay = parseIsoDate(today)?.getDate() ?? 0
  const daysLeft = isCurrentMonth ? lastDay - todayDay : null

  // Newest first; for the same date, the order the API sent (newest first) is kept.
  const byNewest = [...inMonth].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))

  return {
    from,
    to,
    isCurrentMonth,
    monthName: longMonth.format(first),
    income,
    latestIncome: byNewest.find(isIncome) ?? null,
    incomeCount: incomes.length,
    expenses,
    previousExpenses: sumExpenses(transactions, previousRange.from, previousRange.to),
    previousMonthName: longMonth.format(previousFirst),
    saved: roundToPaise(income - expenses),
    categories,
    daysLeft,
    months: getMonthSpending(transactions, monthStart),
    recent: byNewest.slice(0, RECENT_TRANSACTION_COUNT),
  }
}

/** "1–18 Dec 2026" */
export function formatDayRange(from: string, to: string): string {
  const start = parseIsoDate(from) ?? new Date()
  const end = parseIsoDate(to) ?? new Date()
  return `${start.getDate()}–${end.getDate()} ${shortMonthYear.format(end)}`
}

/**
 * The days of last month that GET /dashboard/spending compares this month with:
 * "1–25 Nov" on 25 Dec, "1–28 Feb" on 31 Mar, "1 Nov" on 1 Dec.
 */
export function formatSameDaysLastMonth(today: string): string {
  const end = parseIsoDate(addMonths(today, -1)) ?? new Date()
  const month = shortMonth.format(end)
  return end.getDate() === 1 ? `1 ${month}` : `1–${end.getDate()} ${month}`
}

/** Bar labels: "48k" from a thousand up, "₹640" below it. */
export function formatChartAmount(amount: number): string {
  if (amount < 1000) return formatCurrency(Math.round(amount))
  const thousands = amount / 1000
  return `${thousands < 10 ? thousands.toFixed(1).replace(/\.0$/, '') : Math.round(thousands)}k`
}

/** "December", for the month that `isoDate` falls in. */
export function getMonthName(isoDate: string): string {
  return longMonth.format(parseIsoDate(isoDate) ?? new Date())
}

/** The subtitle's budget part: "₹3,660 left in this month’s budget", or null without monthly budgets. */
/** "₹4,200 left in this month’s budget" or "₹800 over this month’s budget"; null without budgets. */
export function describeBudgetLeft(budget: BudgetOverview | null, summary: DashboardSummary): string | null {
  const { isCurrentMonth, monthName } = summary
  if (!budget) return null
  const whose = isCurrentMonth ? 'this month’s' : `${monthName}’s`
  return budget.left >= 0
    ? `${formatCurrency(budget.left)} left ${isCurrentMonth ? 'in' : 'of'} ${whose} budget`
    : `${formatCurrency(-budget.left)} over ${whose} budget`
}
