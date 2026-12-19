import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

interface CardProps extends HTMLAttributes<HTMLElement> {
  /**
   * Clip content to the rounded corners (default). Turn off when the card holds
   * a popup, such as a Select menu, that has to spill outside it.
   */
  clip?: boolean
}

/** White surface with the standard border and 14px corners. Padding is left to the caller. */
export function Card({ clip = true, className, ...rest }: CardProps) {
  return (
    <section
      className={cn(clip && 'overflow-hidden', 'rounded-card border border-line bg-card', className)}
      {...rest}
    />
  )
}
