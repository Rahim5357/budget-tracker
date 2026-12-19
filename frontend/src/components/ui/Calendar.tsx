import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { cn } from '../../lib/cn'
import {
  addDays,
  addMonths,
  endOfWeek,
  getCalendarWeeks,
  startOfWeek,
  todayIsoDate,
} from '../../lib/date'
import { formatLongDate, formatMonthYear } from '../../lib/format'
import { ChevronLeftIcon, ChevronRightIcon } from '../icons'
import { IconButton } from './IconButton'

interface CalendarProps {
  /** Selected date as YYYY-MM-DD, or empty. */
  value: string
  onSelect: (isoDate: string) => void
  /** Optional range to shade, such as the From and To of a filter. */
  rangeStart?: string
  rangeEnd?: string
}

const WEEKDAYS = [
  { short: 'Mo', long: 'Monday' },
  { short: 'Tu', long: 'Tuesday' },
  { short: 'We', long: 'Wednesday' },
  { short: 'Th', long: 'Thursday' },
  { short: 'Fr', long: 'Friday' },
  { short: 'Sa', long: 'Saturday' },
  { short: 'Su', long: 'Sunday' },
] as const

/** Where each key moves keyboard focus, following the WAI-ARIA date picker grid pattern. */
const KEY_MOVES: Record<string, (isoDate: string, withShift: boolean) => string> = {
  ArrowLeft: (date) => addDays(date, -1),
  ArrowRight: (date) => addDays(date, 1),
  ArrowUp: (date) => addDays(date, -7),
  ArrowDown: (date) => addDays(date, 7),
  Home: startOfWeek,
  End: endOfWeek,
  PageUp: (date, withShift) => addMonths(date, withShift ? -12 : -1),
  PageDown: (date, withShift) => addMonths(date, withShift ? 12 : 1),
}

type DayState = 'endpoint' | 'inRange' | 'today' | 'default'

const DAY_STATE_CLASSES: Record<DayState, string> = {
  endpoint: 'bg-primary font-semibold text-white hover:bg-primary-hover',
  inRange: 'bg-primary-tint font-medium text-primary hover:bg-primary/15',
  today: 'font-semibold text-primary ring-[1.5px] ring-primary ring-inset hover:bg-background',
  default: 'text-ink hover:bg-background',
}

/** A Monday-first month grid. Focuses the selected day (or today) when it mounts. */
export function Calendar({ value, onSelect, rangeStart, rangeEnd }: CalendarProps) {
  const headingId = useId()
  const gridRef = useRef<HTMLTableElement>(null)
  // Read once per opening, so rendering stays pure.
  const [today] = useState(todayIsoDate)

  const [focusedDate, setFocusedDate] = useState(() => value || today)
  // Move real focus only for keyboard moves and on open, not when paging with the arrow buttons.
  const shouldFocusDay = useRef(true)

  useEffect(() => {
    if (!shouldFocusDay.current) return
    shouldFocusDay.current = false
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focusedDate}"]`)?.focus()
  }, [focusedDate])

  const [focusedYear, focusedMonth] = focusedDate.split('-').map(Number)
  const weeks = getCalendarWeeks(focusedYear, focusedMonth - 1)
  const endpoints = new Set([value, rangeStart, rangeEnd].filter(Boolean))

  const getDayState = (isoDate: string): DayState => {
    if (endpoints.has(isoDate)) return 'endpoint'
    if (rangeStart && rangeEnd && isoDate > rangeStart && isoDate < rangeEnd) return 'inRange'
    if (isoDate === today) return 'today'
    return 'default'
  }

  const handleDayKeyDown = (event: KeyboardEvent<HTMLButtonElement>, isoDate: string) => {
    const move = KEY_MOVES[event.key]
    if (!move) return
    event.preventDefault()
    shouldFocusDay.current = true
    setFocusedDate(move(isoDate, event.shiftKey))
  }

  const showMonth = (offset: number) => setFocusedDate((date) => addMonths(date, offset))

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <IconButton icon={ChevronLeftIcon} label="Previous month" onClick={() => showMonth(-1)} />
        <h2 id={headingId} aria-live="polite" className="font-display text-[1rem] font-semibold text-ink">
          {formatMonthYear(focusedDate)}
        </h2>
        <IconButton icon={ChevronRightIcon} label="Next month" onClick={() => showMonth(1)} />
      </div>

      <table
        ref={gridRef}
        role="grid"
        aria-labelledby={headingId}
        className="w-full table-fixed border-separate border-spacing-0.5"
      >
        <thead>
          <tr>
            {WEEKDAYS.map((weekday) => (
              <th key={weekday.short} scope="col" abbr={weekday.long} className="h-8 text-helper font-medium text-ink-muted">
                {weekday.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week.find(Boolean)}>
              {week.map((isoDate, index) =>
                isoDate ? (
                  <td key={isoDate} role="gridcell" aria-selected={isoDate === value} className="p-0">
                    <button
                      type="button"
                      data-date={isoDate}
                      tabIndex={isoDate === focusedDate ? 0 : -1}
                      aria-label={formatLongDate(isoDate)}
                      aria-current={isoDate === today ? 'date' : undefined}
                      onClick={() => onSelect(isoDate)}
                      onKeyDown={(event) => handleDayKeyDown(event, isoDate)}
                      className={cn(
                        'flex h-10 w-full items-center justify-center rounded-control text-body tabular-nums transition-colors',
                        'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary',
                        DAY_STATE_CLASSES[getDayState(isoDate)],
                      )}
                    >
                      {Number(isoDate.slice(-2))}
                    </button>
                  </td>
                ) : (
                  <td key={`blank-${index}`} aria-hidden="true" />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
