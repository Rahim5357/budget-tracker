import type { InputHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { CONTROL_CLASSES } from './controlStyles'

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(CONTROL_CLASSES, className)} {...rest} />
}
