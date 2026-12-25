/** Data of GET /dashboard/income, exactly as the API sends it. */
export interface DashboardIncomeDto {
  /** Income from the 1st of this month through today. */
  amount: number
  /** Category of each income transaction this month, in the same order as `dates`. */
  categories: string[]
  /** YYYY-MM-DD of each income transaction this month. */
  dates: string[]
}

/** This month's income, as the frontend uses it. */
export interface DashboardIncome {
  total: number
  /** How many income transactions there are this month. */
  count: number
  /** The newest income this month; null when there is none. */
  latest: { category: string; date: string } | null
}

/** Data of GET /dashboard/spending, exactly as the API sends it. */
export interface DashboardSpendingDto {
  /** Spending from the 1st of this month through today. */
  amount: number
  /** Change vs the same days of last month, always positive; null when nothing was spent then. */
  percentage: number | null
  /** True when spending is higher than the same days of last month. */
  is_raised: boolean
  /** "November" */
  last_month: string
}

/** This month's spending against the same days of last month, as the frontend uses it. */
export interface DashboardSpending {
  total: number
  /** Change as a percentage, always positive; null when nothing was spent in those days last month. */
  changePercent: number | null
  isRaised: boolean
}

/** One row of GET /dashboard/spending-by-category, exactly as the API sends it. */
export interface DashboardCategorySpendingDto {
  id: string
  category: string
  /** Spent in the category from the 1st of this month through today. */
  spending: number
  /** The budget's monthly limit. */
  budget: number
  /** Whole percentage of the limit, 1 to 100, at which to warn. */
  alert_percent: number
}

/** A monthly budget with what has been spent of it this month, as the frontend uses it. */
export interface DashboardCategorySpending {
  /** The budget's id. */
  id: string
  category: string
  spent: number
  limit: number
  alertPercent: number
}
