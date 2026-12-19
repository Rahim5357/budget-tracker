import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import type { IconComponent } from '../../types/navigation'

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: IconComponent
  /** Read out by screen readers and shown as a tooltip, since there is no visible text. */
  label: string
}

export function IconButton({ icon: Icon, label, className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex size-8 items-center justify-center rounded-nav text-ink-secondary transition-colors',
        'hover:bg-background hover:text-ink',
        'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary',
        'disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-ink-secondary',
        className,
      )}
      {...rest}
    >
      <Icon className="size-[18px]" />
    </button>
  )
}
