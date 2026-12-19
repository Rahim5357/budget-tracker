import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import type { IconComponent } from '../../types/navigation'

export type ButtonVariant = 'primary' | 'secondary' | 'tint' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  icon?: IconComponent
  children: ReactNode
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  secondary: 'border border-input-border bg-card text-ink hover:bg-background',
  tint: 'bg-primary-tint text-primary-hover hover:bg-primary/15',
  danger: 'border border-danger/15 bg-danger-bg text-danger hover:border-danger/30',
}

export function Button({
  variant = 'primary',
  icon: Icon,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex h-11 items-center justify-center gap-2 rounded-control px-5 text-body font-semibold whitespace-nowrap transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANT_CLASSES[variant],
        className,
      )}
      {...rest}
    >
      {Icon && <Icon className="size-[18px] shrink-0" strokeWidth={2} />}
      {children}
    </button>
  )
}
