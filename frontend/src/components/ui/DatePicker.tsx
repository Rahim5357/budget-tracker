import { useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'
import { useDismiss } from '../../hooks/useDismiss'
import { cn } from '../../lib/cn'
import { todayIsoDate } from '../../lib/date'
import { formatDayMonthYear } from '../../lib/format'
import { CalendarIcon } from '../icons'
import { Calendar } from './Calendar'
import { CONTROL_CLASSES, POPOVER_CLASSES } from './controlStyles'

interface DatePickerProps {
  /** Lets a <label htmlFor> name the control. */
  id?: string
  /** Id of the visible label, so the field is read as "From, 01 Dec 2026". */
  labelledBy?: string
  /** YYYY-MM-DD, or empty for no date. */
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rangeStart?: string
  rangeEnd?: string
  /** Which edge of the field the calendar lines up with. Use "end" near the right of the page. */
  align?: 'start' | 'end'
  /** Ids of hint or error text that describe the field. */
  describedBy?: string
  /** Marks the value as wrong, for error styling. */
  invalid?: boolean
}

const FOOTER_BUTTON_CLASSES =
  'h-8 rounded-nav px-2.5 text-[0.875rem] font-medium transition-colors hover:bg-background ' +
  'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary ' +
  'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent'

/** A date field that opens a calendar popup, styled to match the other controls. */
export function DatePicker({
  id,
  labelledBy,
  value,
  onChange,
  placeholder = 'Any date',
  rangeStart,
  rangeEnd,
  align = 'start',
  describedBy,
  invalid = false,
}: DatePickerProps) {
  const dialogId = useId()
  const valueId = `${dialogId}-value`
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [isOpen, setIsOpen] = useState(false)

  const close = (returnFocus = false) => {
    setIsOpen(false)
    if (returnFocus) triggerRef.current?.focus()
  }

  const choose = (isoDate: string) => {
    onChange(isoDate)
    close(true)
  }

  useDismiss(rootRef, isOpen, () => setIsOpen(false))

  // Tabbing out of the picker closes it.
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget
    if (isOpen && next && !rootRef.current?.contains(next)) setIsOpen(false)
  }

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    close(true)
  }

  return (
    <div ref={rootRef} className="relative" onBlur={handleBlur}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? dialogId : undefined}
        aria-labelledby={labelledBy ? `${labelledBy} ${valueId}` : undefined}
        aria-describedby={describedBy}
        // A button can't carry aria-invalid; the error text is read through aria-describedby.
        data-invalid={invalid || undefined}
        onClick={() => setIsOpen((open) => !open)}
        className={cn(
          CONTROL_CLASSES,
          'flex cursor-pointer items-center justify-between gap-2 pr-3 text-left',
          isOpen && 'border-primary ring-3 ring-primary/15',
        )}
      >
        <span id={valueId} className={cn('truncate', !value && 'text-ink-muted/80')}>
          {value ? formatDayMonthYear(value) : placeholder}
        </span>
        <CalendarIcon className="size-[18px] shrink-0 text-ink-secondary" />
      </button>

      {isOpen && (
        <div
          id={dialogId}
          role="dialog"
          aria-label="Choose a date"
          onKeyDown={handleDialogKeyDown}
          className={cn(
            POPOVER_CLASSES,
            'absolute top-full z-30 mt-2 w-[19rem] max-w-[calc(100vw-2rem)] p-3',
            align === 'end' ? 'right-0' : 'left-0',
          )}
        >
          <Calendar value={value} onSelect={choose} rangeStart={rangeStart} rangeEnd={rangeEnd} />
          <div className="mt-2 flex items-center justify-between border-t border-line pt-2">
            <button
              type="button"
              disabled={!value}
              onClick={() => choose('')}
              className={cn(FOOTER_BUTTON_CLASSES, 'text-ink-secondary')}
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => choose(todayIsoDate())}
              className={cn(FOOTER_BUTTON_CLASSES, 'text-primary')}
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
