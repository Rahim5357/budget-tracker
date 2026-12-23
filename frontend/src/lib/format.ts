import { parseIsoDate } from './date'

const LOCALE = 'en-IN'

const wholeRupeeFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const paiseFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const fullDateFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const dayMonthFormatter = new Intl.DateTimeFormat(LOCALE, { day: '2-digit', month: 'short' })
const dayMonthYearFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

const longDateFormatter = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const monthYearFormatter = new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric' })

/** ₹85,000 for whole rupees, ₹120.50 otherwise, grouped the Indian way. */
export function formatCurrency(amount: number): string {
  return Number.isInteger(amount)
    ? wholeRupeeFormatter.format(amount)
    : paiseFormatter.format(amount)
}

const compactRupeeFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumSignificantDigits: 2,
})

/** Amounts of a lakh or more shortened the Indian way ("₹3.2L", "₹1.3Cr"); smaller ones in full. */
export function formatCompactCurrency(amount: number): string {
  return Math.abs(amount) >= 100_000 ? compactRupeeFormatter.format(amount) : wholeRupeeFormatter.format(amount)
}

/** "+₹85,000" or "−₹486": always signed, using a true minus sign. */
export function formatSignedCurrency(amount: number): string {
  const sign = amount < 0 ? '−' : '+'
  return `${sign}${formatCurrency(Math.abs(amount))}`
}

/** "1 Dec 2026" */
export function formatDate(isoDate: string): string {
  const date = parseIsoDate(isoDate)
  return date ? fullDateFormatter.format(date) : isoDate
}

/** "08 Dec" for this year, "05 Jan 2023" for other years. */
export function formatShortDate(isoDate: string, today: Date = new Date()): string {
  const date = parseIsoDate(isoDate)
  if (!date) return isoDate
  return date.getFullYear() === today.getFullYear()
    ? dayMonthFormatter.format(date)
    : dayMonthYearFormatter.format(date)
}

/** "01 Dec 2026", as shown in date fields. */
export function formatDayMonthYear(isoDate: string): string {
  const date = parseIsoDate(isoDate)
  return date ? dayMonthYearFormatter.format(date) : isoDate
}

/** "Saturday, 19 December 2026", for screen reader labels. */
export function formatLongDate(isoDate: string): string {
  const date = parseIsoDate(isoDate)
  return date ? longDateFormatter.format(date) : isoDate
}

/** "December 2026" */
export function formatMonthYear(isoDate: string): string {
  const date = parseIsoDate(isoDate)
  return date ? monthYearFormatter.format(date) : isoDate
}

/** "expense" → "Expense" */
export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}
