import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Link } from '../../router/Link'
import type { IconComponent } from '../../types/navigation'

export type ButtonVariant = 'primary' | 'secondary' | 'tint' | 'danger'

interface ButtonLookProps {
  variant?: ButtonVariant
  icon?: IconComponent
  children: ReactNode
}

interface ButtonProps extends ButtonLookProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {}

interface ButtonLinkProps
  extends ButtonLookProps, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children'> {
  /** In-app path to go to. */
  to: string
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  secondary: 'border border-input-border bg-card text-ink hover:bg-background',
  tint: 'bg-primary-tint text-primary-hover hover:bg-primary/15',
  danger: 'border border-danger/15 bg-danger-bg text-danger hover:border-danger/30',
}

function buttonClasses(variant: ButtonVariant, className: string | undefined): string {
  return cn(
    'inline-flex h-11 items-center justify-center gap-2 rounded-control px-5 text-body font-semibold whitespace-nowrap transition-colors',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
    'disabled:cursor-not-allowed disabled:opacity-50',
    VARIANT_CLASSES[variant],
    className,
  )
}

function ButtonContent({ icon: Icon, children }: Pick<ButtonLookProps, 'icon' | 'children'>) {
  return (
    <>
      {Icon && <Icon className="size-[18px] shrink-0" strokeWidth={2} />}
      {children}
    </>
  )
}

export function Button({
  variant = 'primary',
  icon,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={buttonClasses(variant, className)} {...rest}>
      <ButtonContent icon={icon}>{children}</ButtonContent>
    </button>
  )
}

/** Looks like a Button but navigates, for actions that open another page. */
export function ButtonLink({ variant = 'primary', icon, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClasses(variant, className)} {...rest}>
      <ButtonContent icon={icon}>{children}</ButtonContent>
    </Link>
  )
}
