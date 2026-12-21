import { cn } from '../../lib/cn'

type SkeletonShape = 'line' | 'control'
type SkeletonTone = 'light' | 'dark'

interface SkeletonProps {
  /** "line": a rounded bar standing in for text. "control": a block the size of a form field. */
  shape?: SkeletonShape
  /** "dark" for skeletons on the dark summary strip. */
  tone?: SkeletonTone
  /** Width and height, such as "h-4 w-24". */
  className?: string
}

const SHAPE_CLASSES: Record<SkeletonShape, string> = {
  line: 'rounded-full',
  control: 'rounded-control',
}

const TONE_CLASSES: Record<SkeletonTone, string> = {
  light: 'bg-track',
  dark: 'bg-white/14',
}

/**
 * A grey placeholder block shown while content loads. Decorative: wrap a group of
 * them in an element with role="status" and a text label for screen readers.
 */
export function Skeleton({ shape = 'line', tone = 'light', className }: SkeletonProps) {
  return <div aria-hidden="true" className={cn(SHAPE_CLASSES[shape], TONE_CLASSES[tone], className)} />
}
