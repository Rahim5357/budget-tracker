/** How far back a report looks. Every period ends with the current month. */
export type ReportPeriod = 'month' | 'quarter' | 'half-year' | 'year'

/** One column in the chart and one row in the table: a week (for a one-month report) or a month. */
export interface ReportBucket {
  /** YYYY-MM-DD of the first day. */
  from: string
  /** YYYY-MM-DD of the last day. */
  to: string
  /** Short label under the chart, such as "Oct" or "8–14". */
  shortLabel: string
  /** Label in the table, such as "October" or "8–14 Dec". */
  label: string
  income: number
  expenses: number
  /** Income minus expenses. */
  saved: number
  /** Share of income kept, as a percentage, or null without income. */
  savingsRate: number | null
  /** True for the bucket that holds today, which is still filling up. */
  isToDate: boolean
  /** The category with the most spending, if anything was spent. */
  topCategory: string | null
}

/** One slice of "Where the money went". */
export interface CategoryShare {
  name: string
  amount: number
  /** Share of all spending in the period, as a percentage. */
  percent: number
  /** True for the slice that adds up the smaller categories. */
  isOther: boolean
  /** CSS colour of the slice and its legend dot. */
  color: string
}

export interface Report {
  period: ReportPeriod
  /** YYYY-MM-DD of the first day covered. */
  from: string
  /** YYYY-MM-DD of the last day covered (the end of the current month). */
  to: string
  /** "week" for a one-month report, else "month". */
  bucketUnit: 'week' | 'month'
  buckets: ReportBucket[]
  income: number
  expenses: number
  saved: number
  savingsRate: number | null
  categories: CategoryShare[]
  /** How many transactions fall in the period. */
  transactionCount: number
}
