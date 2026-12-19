import type { ReactNode } from 'react'

interface ChipProps {
  children: ReactNode
}

/** A read-only pill, such as an applied filter. */
export function Chip({ children }: ChipProps) {
  return (
    <span className="inline-flex max-w-full items-center truncate rounded-full bg-track/70 px-3 py-1 text-[0.875rem] leading-5 text-ink-secondary">
      {children}
    </span>
  )
}
