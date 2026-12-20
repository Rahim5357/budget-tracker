import { useEffect, useId, useRef, useState, type KeyboardEvent, type Ref } from 'react'
import { useDismiss } from '../../hooks/useDismiss'
import { cn } from '../../lib/cn'
import { CheckIcon, ChevronDownIcon } from '../icons'
import { CONTROL_CLASSES, POPOVER_CLASSES } from './controlStyles'

export interface SelectOption<T extends string = string> {
  value: T
  label: string
}

interface SelectProps<T extends string> {
  /** Lets a <label htmlFor> name the control. */
  id?: string
  /** Id of the visible label, used to name the popup list. Falls back to the button. */
  labelledBy?: string
  options: readonly SelectOption<T>[]
  value: T
  onValueChange: (value: T) => void
  disabled?: boolean
  /** Shown, greyed out, while the value matches no option (for example an empty string). */
  placeholder?: string
  /** Ids of hint or error text that describe the field. */
  describedBy?: string
  /** Marks the value as wrong, for error styling and screen readers. */
  invalid?: boolean
  /** Reaches the button, for example to focus it from outside. */
  ref?: Ref<HTMLButtonElement>
  className?: string
}

const TYPEAHEAD_RESET_MS = 500

/**
 * A styled single-choice dropdown following the WAI-ARIA "select-only combobox" pattern.
 * Keyboard: arrows, Home/End, Enter/Space to pick, Escape to close, and typing to jump.
 */
export function Select<T extends string>({
  id,
  labelledBy,
  options,
  value,
  onValueChange,
  disabled = false,
  placeholder = '',
  describedBy,
  invalid = false,
  ref,
  className,
}: SelectProps<T>) {
  const listboxId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const listboxRef = useRef<HTMLUListElement>(null)
  const typeahead = useRef({ query: '', timer: 0 })

  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const selectedIndex = options.findIndex((option) => option.value === value)
  const selectedOption = options[selectedIndex]
  const lastIndex = options.length - 1
  const optionId = (index: number) => `${listboxId}-option-${index}`

  const open = (index = Math.max(selectedIndex, 0)) => {
    setActiveIndex(index)
    setIsOpen(true)
  }

  const close = () => setIsOpen(false)

  const choose = (index: number) => {
    const option = options[index]
    if (option && option.value !== value) onValueChange(option.value)
    close()
  }

  /** Index of the next option whose label starts with the typed letters. */
  const findByTypeahead = (character: string): number => {
    const state = typeahead.current
    window.clearTimeout(state.timer)
    state.query += character.toLowerCase()
    state.timer = window.setTimeout(() => {
      state.query = ''
    }, TYPEAHEAD_RESET_MS)

    const start = isOpen ? activeIndex : selectedIndex
    // A repeated single letter cycles through matches; a longer query refines from the current one.
    const offset = state.query.length === 1 ? 1 : 0
    for (let step = 0; step < options.length; step += 1) {
      const index = (start + offset + step + options.length) % options.length
      if (options[index]?.label.toLowerCase().startsWith(state.query)) return index
    }
    return -1
  }

  useDismiss(rootRef, isOpen, close)

  // Keep the highlighted option in view while moving through a long list.
  useEffect(() => {
    if (!isOpen || activeIndex < 0) return
    listboxRef.current?.children[activeIndex]?.scrollIntoView({ block: 'nearest' })
  }, [isOpen, activeIndex])

  useEffect(() => () => window.clearTimeout(typeahead.current.timer), [])

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const { key } = event
    const isPrintable = key.length === 1 && key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey

    if (!isOpen) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
        event.preventDefault()
        open()
      } else if (key === 'Home' || key === 'End') {
        event.preventDefault()
        open(key === 'Home' ? 0 : lastIndex)
      } else if (isPrintable) {
        const match = findByTypeahead(key)
        if (match >= 0) open(match)
      }
      return
    }

    switch (key) {
      case 'ArrowDown':
        event.preventDefault()
        setActiveIndex((index) => Math.min(index + 1, lastIndex))
        break
      case 'ArrowUp':
        event.preventDefault()
        if (event.altKey) choose(activeIndex)
        else setActiveIndex((index) => Math.max(index - 1, 0))
        break
      case 'Home':
      case 'End':
        event.preventDefault()
        setActiveIndex(key === 'Home' ? 0 : lastIndex)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        choose(activeIndex)
        break
      case 'Escape':
        event.preventDefault()
        close()
        break
      case 'Tab':
        close()
        break
      default:
        if (isPrintable) {
          const match = findByTypeahead(key)
          if (match >= 0) setActiveIndex(match)
        }
    }
  }

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <button
        ref={ref}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={handleKeyDown}
        className={cn(
          CONTROL_CLASSES,
          'flex cursor-pointer items-center justify-between gap-2 pr-3 text-left disabled:cursor-not-allowed disabled:opacity-60',
          isOpen && 'border-primary ring-3 ring-primary/15',
        )}
      >
        <span className={cn('truncate', !selectedOption && 'text-ink-muted/80')}>
          {selectedOption?.label ?? placeholder}
        </span>
        <ChevronDownIcon
          className={cn('size-4 shrink-0 text-ink-secondary transition-transform', isOpen && 'rotate-180')}
        />
      </button>

      <ul
        ref={listboxRef}
        id={listboxId}
        role="listbox"
        tabIndex={-1}
        aria-labelledby={labelledBy ?? id}
        hidden={!isOpen}
        className={cn(
          POPOVER_CLASSES,
          'absolute top-full left-0 z-30 mt-2 max-h-[300px] w-max max-w-[min(20rem,calc(100vw-2rem))] min-w-full overflow-y-auto overscroll-contain p-1.5',
        )}
      >
        {options.map((option, index) => {
          const isSelected = index === selectedIndex
          const isActive = index === activeIndex

          return (
            <li
              key={option.value}
              id={optionId(index)}
              role="option"
              aria-selected={isSelected}
              // Keep focus on the button so keyboard handling keeps working.
              onMouseDown={(event) => event.preventDefault()}
              onMouseMove={() => setActiveIndex(index)}
              onClick={() => choose(index)}
              className={cn(
                'flex h-10 cursor-pointer items-center justify-between gap-3 rounded-nav px-3 text-body',
                isSelected
                  ? 'bg-primary-tint font-semibold text-primary'
                  : isActive
                    ? 'bg-background text-ink'
                    : 'text-ink',
                isSelected && isActive && 'bg-primary/15',
              )}
            >
              <span className="truncate">{option.label}</span>
              {isSelected && <CheckIcon className="size-[18px] shrink-0" strokeWidth={2.25} />}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
