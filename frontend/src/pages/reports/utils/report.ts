import type { CsvCell } from '../../../lib/csv'
import { parseIsoDate, toIsoDate } from '../../../lib/date'
import { isIncome } from '../../../lib/transactionKind'
import type { CategorySpending, MonthlySpending } from '../../../types/report'
import type { Transaction } from '../../../types/transaction'
import {
  CATEGORY_COLORS,
  NAMED_CATEGORY_COUNT,
  OTHER_CATEGORY_COLOR,
  REPORT_PERIOD_MONTHS,
  REPORT_PERIOD_OPTIONS,
  UNCATEGORISED_LABEL,
} from '../constants'
import type { CategoryShare, Report, ReportBucket, ReportPeriod } from '../types'

const LOCALE = 'en-IN'
const shortMonth = new Intl.DateTimeFormat(LOCALE, { month: 'short' })
const longMonth = new Intl.DateTimeFormat(LOCALE, { month: 'long' })
const longMonthYear = new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric' })
const shortMonthYear = new Intl.DateTimeFormat(LOCALE, { month: 'short', year: 'numeric' })

/** Days in a one-month report's weekly buckets: 1–7, 8–14, 15–21, then 22 to the month's end. */
const WEEK_LENGTH = 7

function roundToPaise(amount: number): number {
  return Math.round(amount * 100) / 100
}

function savingsRate(income: number, saved: number): number | null {
  return income > 0 ? (saved / income) * 100 : null
}

function categoryName(transaction: Transaction): string {
  return transaction.category.trim() || UNCATEGORISED_LABEL
}

function isInRange(isoDate: string, from: string, to: string): boolean {
  return isoDate >= from && isoDate <= to
}

/** First day of the earliest month and last day of the current month that a period covers. */
export function getReportRange(period: ReportPeriod, today: string): { from: string; to: string } {
  const date = parseIsoDate(today) ?? new Date()
  const months = REPORT_PERIOD_MONTHS[period]
  return {
    from: toIsoDate(new Date(date.getFullYear(), date.getMonth() - (months - 1), 1)),
    to: toIsoDate(new Date(date.getFullYear(), date.getMonth() + 1, 0)),
  }
}

type BucketFrame = Pick<ReportBucket, 'from' | 'to' | 'shortLabel' | 'label'>

function getMonthFrames(from: string, months: number): BucketFrame[] {
  const start = parseIsoDate(from) ?? new Date()
  const firstYear = start.getFullYear()
  const lastYear = new Date(firstYear, start.getMonth() + months - 1, 1).getFullYear()
  const spansYears = firstYear !== lastYear

  return Array.from({ length: months }, (_, index) => {
    const first = new Date(firstYear, start.getMonth() + index, 1)
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0)
    return {
      from: toIsoDate(first),
      to: toIsoDate(last),
      shortLabel: shortMonth.format(first),
      label: spansYears ? longMonthYear.format(first) : longMonth.format(first),
    }
  })
}

function getWeekFrames(from: string): BucketFrame[] {
  const start = parseIsoDate(from) ?? new Date()
  const daysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate()
  const month = shortMonth.format(start)
  const frames: BucketFrame[] = []

  for (let firstDay = 1; firstDay <= daysInMonth; firstDay += WEEK_LENGTH) {
    // The last bucket takes the leftover days (29–31) rather than leaving them as a stub.
    const isLast = firstDay + WEEK_LENGTH * 2 > daysInMonth + 1
    const lastDay = isLast ? daysInMonth : firstDay + WEEK_LENGTH - 1
    const days = `${firstDay}–${lastDay}`
    frames.push({
      from: toIsoDate(new Date(start.getFullYear(), start.getMonth(), firstDay)),
      to: toIsoDate(new Date(start.getFullYear(), start.getMonth(), lastDay)),
      shortLabel: days,
      label: `${days} ${month}`,
    })
    if (isLast) break
  }
  return frames
}

/** Spending per category, biggest first, matched without regard to case. */
function getCategoryTotals(expenses: readonly Transaction[]): CategorySpending[] {
  const totals = new Map<string, CategorySpending>()
  for (const transaction of expenses) {
    const name = categoryName(transaction)
    const key = name.toLowerCase()
    const entry = totals.get(key) ?? { name, amount: 0 }
    entry.amount += Math.abs(transaction.amount)
    totals.set(key, entry)
  }
  return [...totals.values()].sort((a, b) => b.amount - a.amount)
}

/**
 * The colour slot of each of the biggest categories of all time (lower-cased name → colour).
 * Based on all transactions, so a category keeps its colour whichever period is shown.
 */
export function getCategoryColors(transactions: readonly Transaction[]): Map<string, string> {
  const expenses = transactions.filter((transaction) => !isIncome(transaction))
  return new Map(
    getCategoryTotals(expenses)
      .slice(0, NAMED_CATEGORY_COUNT)
      .map(({ name }, index) => [name.toLowerCase(), CATEGORY_COLORS[index]]),
  )
}

/**
 * Donut slices from per-category totals (biggest first): the coloured categories by name,
 * and the rest added up as "Other", each with its share of `total`.
 */
export function getCategoryShares(
  totals: readonly CategorySpending[],
  colors: ReadonlyMap<string, string>,
  total: number,
): CategoryShare[] {
  if (total <= 0) return []
  const named: CategoryShare[] = []
  let other = 0

  for (const { name, amount } of totals) {
    const color = colors.get(name.toLowerCase())
    if (color) named.push({ name, amount: roundToPaise(amount), percent: (amount / total) * 100, isOther: false, color })
    else other += amount
  }
  if (other > 0) {
    named.push({
      name: 'Other',
      amount: roundToPaise(other),
      percent: (other / total) * 100,
      isOther: true,
      color: OTHER_CATEGORY_COLOR,
    })
  }
  return named
}

/** Totals, chart buckets, table rows and category split for one period ending this month. */
export function buildReport(transactions: readonly Transaction[], period: ReportPeriod, today: string): Report {
  const { from, to } = getReportRange(period, today)
  const bucketUnit = period === 'month' ? 'week' : 'month'
  const frames = bucketUnit === 'week' ? getWeekFrames(from) : getMonthFrames(from, REPORT_PERIOD_MONTHS[period])
  const inPeriod = transactions.filter((transaction) => isInRange(transaction.date, from, to))

  const buckets = frames.map((frame): ReportBucket => {
    const inBucket = inPeriod.filter((transaction) => isInRange(transaction.date, frame.from, frame.to))
    const bucketExpenses = inBucket.filter((transaction) => !isIncome(transaction))
    const income = roundToPaise(inBucket.filter(isIncome).reduce((sum, t) => sum + Math.abs(t.amount), 0))
    const expenses = roundToPaise(bucketExpenses.reduce((sum, t) => sum + Math.abs(t.amount), 0))
    const saved = roundToPaise(income - expenses)
    return {
      ...frame,
      income,
      expenses,
      saved,
      savingsRate: savingsRate(income, saved),
      isToDate: isInRange(today, frame.from, frame.to),
      topCategory: getCategoryTotals(bucketExpenses)[0]?.name ?? null,
    }
  })

  const income = roundToPaise(buckets.reduce((sum, bucket) => sum + bucket.income, 0))
  const expenses = roundToPaise(buckets.reduce((sum, bucket) => sum + bucket.expenses, 0))
  const saved = roundToPaise(income - expenses)
  const periodExpenses = inPeriod.filter((transaction) => !isIncome(transaction))

  return {
    period,
    from,
    to,
    bucketUnit,
    buckets,
    income,
    expenses,
    saved,
    savingsRate: savingsRate(income, saved),
    categories: getCategoryShares(getCategoryTotals(periodExpenses), getCategoryColors(transactions), expenses),
    transactionCount: inPeriod.length,
  }
}

/**
 * The report with its chart and table rows taken from GET /monthly-spending: each row gets
 * its label from the period's month (or week) frames, matched on its first day. The totals
 * are the rows added up, so the table's total row matches them. A frame the API did not send
 * stays at zero.
 */
export function withMonthlySpending(report: Report, rows: readonly MonthlySpending[], today: string): Report {
  const frames = report.bucketUnit === 'week' ? getWeekFrames(report.from) : getMonthFrames(report.from, REPORT_PERIOD_MONTHS[report.period])
  const byFirstDay = new Map(rows.map((row) => [row.from, row]))

  const buckets = frames.map((frame): ReportBucket => {
    const row = byFirstDay.get(frame.from)
    const income = row?.income ?? 0
    const expenses = row?.expenses ?? 0
    return {
      ...frame,
      income,
      expenses,
      saved: row?.saved ?? 0,
      savingsRate: row?.savingsRate ?? null,
      isToDate: isInRange(today, frame.from, frame.to),
      // The API has no categories per row; only the browser's biggest week card uses this.
      topCategory: null,
    }
  })

  const income = roundToPaise(buckets.reduce((sum, bucket) => sum + bucket.income, 0))
  const expenses = roundToPaise(buckets.reduce((sum, bucket) => sum + bucket.expenses, 0))
  const saved = roundToPaise(income - expenses)
  return { ...report, buckets, income, expenses, saved, savingsRate: savingsRate(income, saved) }
}

/** The bucket with the most spending, or null if nothing was spent. */
export function getBiggestBucket(report: Report): ReportBucket | null {
  return report.buckets.reduce<ReportBucket | null>(
    (biggest, bucket) => (bucket.expenses > (biggest?.expenses ?? 0) ? bucket : biggest),
    null,
  )
}

/** "Jul – Dec 2026 · 6 months", "Nov 2026 – Jan 2027 · 3 months", or "December 2026" for one month. */
export function formatReportRange(period: ReportPeriod, today: string): string {
  const { from, to } = getReportRange(period, today)
  const start = parseIsoDate(from) ?? new Date()
  const end = parseIsoDate(to) ?? new Date()
  const months = REPORT_PERIOD_MONTHS[period]
  if (months === 1) return longMonthYear.format(end)

  const startLabel = start.getFullYear() === end.getFullYear() ? shortMonth.format(start) : shortMonthYear.format(start)
  return `${startLabel} – ${shortMonthYear.format(end)} · ${months} months`
}

/** Earliest and latest transaction dates, or null with no transactions. */
function getRecordSpan(transactions: readonly Transaction[]): { first: string; last: string } | null {
  if (transactions.length === 0) return null
  let first = transactions[0].date
  let last = first
  for (const { date } of transactions) {
    if (date < first) first = date
    if (date > last) last = date
  }
  return { first, last }
}

export interface EmptyPeriodHelp {
  /** Where the records are, such as "Your latest records are from March 2026." */
  hint: string
  /** The shortest longer period that has records, if any. */
  suggestedPeriod: ReportPeriod | null
}

/** For a period with nothing in it: where the records are, and a longer period worth showing. */
export function getEmptyPeriodHelp(
  transactions: readonly Transaction[],
  period: ReportPeriod,
  today: string,
): EmptyPeriodHelp {
  const span = getRecordSpan(transactions)
  const { from } = getReportRange(period, today)
  const monthOf = (isoDate: string) => longMonthYear.format(parseIsoDate(isoDate) ?? new Date())
  const hint = !span
    ? 'Nothing has been recorded yet.'
    : span.last < from
      ? `Your latest records are from ${monthOf(span.last)}.`
      : `Your records start in ${monthOf(span.first)}.`

  const longer = REPORT_PERIOD_OPTIONS.map((option) => option.value).filter(
    (option) => REPORT_PERIOD_MONTHS[option] > REPORT_PERIOD_MONTHS[period],
  )
  const suggestedPeriod =
    longer.find((option) => {
      const range = getReportRange(option, today)
      return transactions.some((transaction) => isInRange(transaction.date, range.from, range.to))
    }) ?? null

  return { hint, suggestedPeriod }
}

/** The table as CSV rows: a header, one row per bucket, and the total. */
export function toReportCsvRows(report: Report): CsvCell[][] {
  const rate = (value: number | null) => (value === null ? '' : `${Math.round(value)}%`)
  return [
    [report.bucketUnit === 'week' ? 'Week' : 'Month', 'Income', 'Expenses', 'Saved', 'Savings rate'],
    ...report.buckets.map((bucket) => [
      bucket.isToDate ? `${bucket.label} (to date)` : bucket.label,
      bucket.income,
      bucket.expenses,
      bucket.saved,
      rate(bucket.savingsRate),
    ]),
    ['Total', report.income, report.expenses, report.saved, rate(report.savingsRate)],
  ]
}
