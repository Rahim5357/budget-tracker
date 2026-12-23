import type { SelectOption } from '../../components/ui/Select'
import type { ReportPeriod } from './types'

export const REPORT_PERIOD_OPTIONS: readonly SelectOption<ReportPeriod>[] = [
  { value: 'month', label: 'Month' },
  { value: 'quarter', label: '3 months' },
  { value: 'half-year', label: '6 months' },
  { value: 'year', label: 'Year' },
]

export const DEFAULT_REPORT_PERIOD: ReportPeriod = 'half-year'

/** How many months each period covers, ending with the current month. */
export const REPORT_PERIOD_MONTHS: Readonly<Record<ReportPeriod, number>> = {
  month: 1,
  quarter: 3,
  'half-year': 6,
  year: 12,
}

/**
 * Named categories in "Where the money went"; the rest fold into "Other".
 * Five named plus Other keeps the donut readable and inside the validated colours.
 */
export const NAMED_CATEGORY_COUNT = 5

/**
 * Donut colours in fixed order, checked for colour-blind separation on white.
 * Slots go to the five biggest categories of all time, so a category keeps its colour when the
 * period changes. "Other" is always the neutral grey.
 */
export const CATEGORY_COLORS: readonly string[] = [
  'var(--color-chart-1)',
  'var(--color-chart-2)',
  'var(--color-chart-3)',
  'var(--color-chart-4)',
  'var(--color-chart-5)',
]
export const OTHER_CATEGORY_COLOR = 'var(--color-chart-other)'

/** Shown for transactions saved without a category. */
export const UNCATEGORISED_LABEL = 'Uncategorised'

/** How many placeholder rows the loading table shows. */
export const SKELETON_TABLE_ROWS = 4
