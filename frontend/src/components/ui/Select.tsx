import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { useDismiss } from '../../hooks/useDismiss'
import { cn } from '../../lib/cn'
import { CheckIcon, ChevronDownIcon } from '../icons'
import { CONTROL_CLASSES, POPOVER_CLASSES } from './controlStyles'
import { SelectMenuContext } from './selectMenu'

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
  /**
   * Extra controls pinned under the options, such as "New category". Rendered only while the
   * menu is open, so its state resets each time; they can close it with `useSelectMenu`.
   * Tab from the button moves into it.
   */
  footer?: ReactNode
  /** Shown in the menu in place of the list while there are no options, such as "No categories yet". */
  emptyState?: ReactNode
  className?: string
}

const TYPEAHEAD_RESET_MS = 500
/** Gap between the button and the menu, and the least room to keep from the viewport edge. */
const MENU_OFFSET_PX = 8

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
  footer,
  emptyState,
  className,
}: SelectProps<T>) {
  const listboxId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const footerRef = useRef<HTMLDivElement>(null)
  const listboxRef = useRef<HTMLUListElement>(null)
  const typeahead = useRef({ query: '', timer: 0 })

  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [opensUp, setOpensUp] = useState(false)

  const selectedIndex = options.findIndex((option) => option.value === value)
  const selectedOption = options[selectedIndex]
  const lastIndex = options.length - 1
  const optionId = (index: number) => `${listboxId}-option-${index}`

  const open = (index = Math.max(selectedIndex, 0)) => {
    // No options means nothing to highlight (and no option id for aria-activedescendant).
    setActiveIndex(options.length === 0 ? -1 : index)
    setIsOpen(true)
  }

  const close = () => setIsOpen(false)

  const closeAndRefocus = useCallback(() => {
    setIsOpen(false)
    buttonRef.current?.focus()
  }, [])
  const menuContext = useMemo(() => ({ closeMenu: closeAndRefocus }), [closeAndRefocus])

  /** Shares the button with the caller's ref as well as this component's own. */
  const setButtonRef = (node: HTMLButtonElement | null) => {
    buttonRef.current = node
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
  }

  // Close when focus moves to something outside, for example by tabbing out of the footer.
  // A null target (a click on blank space) is left to useDismiss.
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget
    if (isOpen && next && !rootRef.current?.contains(next)) close()
  }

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

  // Open upward when the menu doesn't fit below the button but fits better above. Measured
  // before paint, so the menu never flashes in the wrong place.
  useLayoutEffect(() => {
    if (!isOpen || !rootRef.current || !popupRef.current) return
    const button = rootRef.current.getBoundingClientRect()
    const menuHeight = popupRef.current.offsetHeight + MENU_OFFSET_PX * 2
    const spaceBelow = window.innerHeight - button.bottom
    const spaceAbove = button.top
    setOpensUp(spaceBelow < menuHeight && spaceAbove > spaceBelow)
  }, [isOpen])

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
      case 'Tab': {
        const footerControl =
          !event.shiftKey && footerRef.current?.querySelector<HTMLElement>('button, input, [tabindex]')
        if (footerControl) {
          event.preventDefault()
          footerControl.focus()
        } else {
          close()
        }
        break
      }
      default:
        if (isPrintable) {
          const match = findByTypeahead(key)
          if (match >= 0) setActiveIndex(match)
        }
    }
  }

  return (
    <div ref={rootRef} onBlur={handleBlur} className={cn('relative', className)}>
      <button
        ref={setButtonRef}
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

      <div
        ref={popupRef}
        hidden={!isOpen}
        className={cn(
          POPOVER_CLASSES,
          'absolute left-0 z-30 w-max max-w-[min(20rem,calc(100vw-2rem))] min-w-full p-1.5',
          opensUp ? 'bottom-full mb-2' : 'top-full mt-2',
        )}
      >
        <ul
          ref={listboxRef}
          id={listboxId}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={labelledBy ?? id}
          className="max-h-[300px] overflow-y-auto overscroll-contain"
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
        {options.length === 0 && emptyState}
        {isOpen && footer && (
          <div ref={footerRef}>
            <SelectMenuContext value={menuContext}>{footer}</SelectMenuContext>
          </div>
        )}
      </div>
    </div>
  )
}
