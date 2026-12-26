import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import type { IconComponent } from '../../types/navigation'

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: IconComponent
  /** Read out by screen readers and shown as a tooltip, since there is no visible text. */
  label: string
  /** "danger" for a destructive action such as delete: red, with a red hover. */
  tone?: IconButtonTone
}

type IconButtonTone = 'neutral' | 'danger'

const TONE_CLASSES: Record<IconButtonTone, string> = {
  neutral: 'text-ink-secondary hover:bg-background hover:text-ink disabled:hover:text-ink-secondary',
  danger: 'text-danger hover:bg-danger-bg disabled:hover:text-danger',
}

export function IconButton({ icon: Icon, label, tone = 'neutral', className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex size-8 items-center justify-center rounded-nav transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary',
        'disabled:cursor-not-allowed disabled:hover:bg-transparent',
        TONE_CLASSES[tone],
        className,
      )}
      {...rest}
    >
      <Icon className="size-[18px]" />
    </button>
  )
}
