import type { ReactNode } from 'react'

interface TwoPanelGridProps {
  main: ReactNode
  side: ReactNode
}

/**
 * Main and side panels shared 3 : 2. They wrap to a stack once both
 * minimum widths (420 and 320) no longer fit side by side.
 */
export function TwoPanelGrid({ main, side }: TwoPanelGridProps) {
  return (
    <div className="flex flex-wrap items-stretch gap-5 desktop:gap-6">
      <div className="flex min-w-0 flex-[3_1_420px] flex-col">{main}</div>
      <div className="flex min-w-0 flex-[2_1_320px] flex-col">{side}</div>
    </div>
  )
}
