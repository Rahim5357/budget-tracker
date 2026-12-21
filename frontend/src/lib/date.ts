/** Helpers for calendar dates kept as YYYY-MM-DD strings, read in local time. */

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Parses YYYY-MM-DD as a local date, so the day never shifts with the time zone. */
export function parseIsoDate(isoDate: string): Date | null {
  const [year, month, day] = isoDate.split('-').map(Number)
  if (!year || !month || !day) return null
  return new Date(year, month - 1, day)
}

export interface DateRange {
  from: string
  to: string
}

/** First and last day of the month that `date` falls in. */
export function getMonthRange(date: Date): DateRange {
  const year = date.getFullYear()
  const month = date.getMonth()
  return {
    from: toIsoDate(new Date(year, month, 1)),
    to: toIsoDate(new Date(year, month + 1, 0)),
  }
}

/** True when the range covers exactly one whole calendar month. */
export function isWholeMonth({ from, to }: DateRange): boolean {
  const start = parseIsoDate(from)
  if (!start || start.getDate() !== 1) return false
  return getMonthRange(start).to === to
}

export function todayIsoDate(): string {
  return toIsoDate(new Date())
}

function parseOrToday(isoDate: string): Date {
  return parseIsoDate(isoDate) ?? new Date()
}

export function addDays(isoDate: string, days: number): string {
  const date = parseOrToday(isoDate)
  date.setDate(date.getDate() + days)
  return toIsoDate(date)
}

/** Moves by whole months, keeping the day where possible (31 Jan + 1 month → 28/29 Feb). */
export function addMonths(isoDate: string, months: number): string {
  const date = parseOrToday(isoDate)
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1)
  const daysInTarget = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  target.setDate(Math.min(date.getDate(), daysInTarget))
  return toIsoDate(target)
}

/** 0 for Monday through 6 for Sunday. */
function mondayBasedWeekday(date: Date): number {
  return (date.getDay() + 6) % 7
}

export function startOfWeek(isoDate: string): string {
  return addDays(isoDate, -mondayBasedWeekday(parseOrToday(isoDate)))
}

export function endOfWeek(isoDate: string): string {
  return addDays(isoDate, 6 - mondayBasedWeekday(parseOrToday(isoDate)))
}

/** The month as Monday-first weeks of YYYY-MM-DD dates, with null for days outside it. */
export function getCalendarWeeks(year: number, monthIndex: number): (string | null)[][] {
  const leadingBlanks = mondayBasedWeekday(new Date(year, monthIndex, 1))
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const cells: (string | null)[] = Array.from({ length: leadingBlanks }, () => null)

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(toIsoDate(new Date(year, monthIndex, day)))
  }
  while (cells.length % 7 !== 0) cells.push(null)

  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7))
}
