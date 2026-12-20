import type { TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { CONTROL_BASE_CLASSES } from './controlStyles'

/** Multi-line text box with the same look as Input. */
export function Textarea({ className, rows = 3, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={rows}
      className={cn(CONTROL_BASE_CLASSES, 'min-h-22 resize-y py-2.5 text-body', className)}
      {...rest}
    />
  )
}
