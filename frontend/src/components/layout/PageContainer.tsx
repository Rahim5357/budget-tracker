import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type ContainerWidth = 'wide' | 'medium' | 'narrow'

interface PageContainerProps {
  width?: ContainerWidth
  children: ReactNode
}

const WIDTH_CLASSES: Record<ContainerWidth, string> = {
  wide: 'max-w-wide',
  medium: 'max-w-medium',
  narrow: 'max-w-narrow',
}

/** Centred content column. Pick the width from the layout spec for the screen. */
export function PageContainer({ width = 'wide', children }: PageContainerProps) {
  return (
    <div className={cn('mx-auto flex w-full flex-col gap-6', WIDTH_CLASSES[width])}>{children}</div>
  )
}
