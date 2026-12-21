import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'
import { CONTROL_CLASSES } from './controlStyles'

/** Single-line text box. Accepts `ref` like a plain <input>. */
export function Input({ className, ...rest }: ComponentProps<'input'>) {
  return <input className={cn(CONTROL_CLASSES, className)} {...rest} />
}
