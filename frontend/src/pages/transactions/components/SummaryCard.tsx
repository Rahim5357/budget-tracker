import type { ReactNode } from 'react'
import { Card } from '../../../components/ui/Card'

interface SummaryCardProps {
  title: string
  subtitle?: string
  children: ReactNode
}

/** A small titled card for the side column of the add-transaction page. */
export function SummaryCard({ title, subtitle, children }: SummaryCardProps) {
  return (
    <Card className="p-5 tablet:p-6">
      <h2 className="font-display text-section font-semibold text-ink">{title}</h2>
      {subtitle && <p className="mt-1 text-[0.875rem] leading-5 text-ink-muted">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </Card>
  )
}
