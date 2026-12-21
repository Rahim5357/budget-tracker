import { useId } from 'react'
import { cn } from '../../lib/cn'
import type { SelectOption } from './Select'

export type RadioGroupVariant = 'segmented' | 'chips'

interface RadioGroupProps<T extends string> {
  /** Id of the visible text that names the group. */
  labelledBy: string
  options: readonly SelectOption<T>[]
  /** The chosen value, or an empty string when nothing is chosen yet. */
  value: T | ''
  onValueChange: (value: T) => void
  /** "segmented": joined tabs on a grey track. "chips": separate rounded pills that wrap. */
  variant?: RadioGroupVariant
  /** Ids of hint or error text that describe the group. */
  describedBy?: string
  invalid?: boolean
  className?: string
}

const GROUP_CLASSES: Record<RadioGroupVariant, string> = {
  segmented: 'inline-grid auto-cols-fr grid-flow-col gap-1 rounded-control bg-track p-1',
  chips: 'flex flex-wrap gap-2.5',
}

const OPTION_CLASSES: Record<RadioGroupVariant, { base: string; checked: string; unchecked: string }> = {
  segmented: {
    base: 'h-10 rounded-nav px-6 tablet:px-8',
    checked: 'bg-card font-semibold text-ink shadow-[0_1px_2px_rgb(20_24_31/0.12)]',
    unchecked: 'font-medium text-ink-secondary hover:text-ink',
  },
  chips: {
    base: 'h-10 rounded-full border px-4',
    checked: 'border-primary bg-primary-tint font-medium text-primary',
    unchecked: 'border-input-border bg-card text-ink hover:border-ink-muted/50',
  },
}

/**
 * A single choice from a few options, shown all at once. Built from native radio
 * buttons, so Tab enters the group, arrow keys move the choice and forms read it as one field.
 */
export function RadioGroup<T extends string>({
  labelledBy,
  options,
  value,
  onValueChange,
  variant = 'chips',
  describedBy,
  invalid = false,
  className,
}: RadioGroupProps<T>) {
  const name = useId()
  const styles = OPTION_CLASSES[variant]

  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      className={cn(GROUP_CLASSES[variant], className)}
    >
      {options.map((option) => {
        const isChecked = option.value === value
        return (
          <label
            key={option.value}
            className={cn(
              'flex cursor-pointer items-center justify-center text-body whitespace-nowrap transition-colors',
              'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary',
              styles.base,
              isChecked ? styles.checked : styles.unchecked,
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={isChecked}
              onChange={() => onValueChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        )
      })}
    </div>
  )
}
