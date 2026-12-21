import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

type ChipTone = 'neutral' | 'primary'

interface ChipProps {
  children: ReactNode
  tone?: ChipTone
}

const TONE_CLASSES: Record<ChipTone, string> = {
  neutral: 'bg-track/70 text-ink-secondary',
  primary: 'bg-primary-tint text-primary',
}

/** A read-only pill, such as an applied filter or a category. */
export function Chip({ children, tone = 'neutral' }: ChipProps) {
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center align-middle truncate rounded-full px-2.5 py-0.5 text-[0.875rem] leading-5 whitespace-nowrap',
        TONE_CLASSES[tone],
      )}
    >
      {children}
    </span>
  )
}
