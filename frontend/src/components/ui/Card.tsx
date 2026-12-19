import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

/** White surface with the standard border and 14px corners. Padding is left to the caller. */
export function Card({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={cn('overflow-hidden rounded-card border border-line bg-card', className)}
      {...rest}
    />
  )
}
