import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'> {
  label: ReactNode
}

/** A native checkbox in the brand colour with its label beside it. */
export function Checkbox({ label, id, className, ...rest }: CheckboxProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <input
        id={inputId}
        type="checkbox"
        className="size-5 shrink-0 cursor-pointer rounded accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        {...rest}
      />
      <label htmlFor={inputId} className="cursor-pointer text-body text-ink">
        {label}
      </label>
    </div>
  )
}
