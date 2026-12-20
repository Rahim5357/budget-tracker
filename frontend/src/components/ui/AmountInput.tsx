import type { InputHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { CONTROL_BASE_CLASSES } from './controlStyles'

interface AmountInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'inputMode'> {
  /** Shown before the number, such as ₹. */
  currencySymbol?: string
}

/** A large money field with the currency symbol drawn inside it. Takes text so it never rounds what is typed. */
export function AmountInput({ currencySymbol = '₹', className, ...rest }: AmountInputProps) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-5 flex items-center font-display text-[1.5rem] font-medium text-ink-secondary"
      >
        {currencySymbol}
      </span>
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        className={cn(
          CONTROL_BASE_CLASSES,
          'h-16 pl-12 font-display text-big-number font-semibold tabular-nums placeholder:font-medium',
          className,
        )}
        {...rest}
      />
    </div>
  )
}
