/** Data of GET /total-income/{months}, exactly as the API sends it. */
export interface TotalIncomeDto {
  total_income: number
  average_income: number
}

/** Income for a report period, as the frontend uses it. */
export interface TotalIncome {
  /** Income from the 1st of the first month through today. */
  total: number
  /** Total divided by the number of calendar months in the period. */
  averagePerMonth: number
}

/** Data of GET /total-spending/{months}, exactly as the API sends it. */
export interface TotalSpendingDto {
  total_spending: number
  average_spending: number
}

/** Spending for a report period, as the frontend uses it. */
export interface TotalSpending {
  /** Spending from the 1st of the first month through today. */
  total: number
  /** Total divided by the number of calendar months in the period. */
  averagePerMonth: number
}

/** Data of GET /biggest-spending/{months}, exactly as the API sends it. */
export interface BiggestSpendingDto {
  amount: number
  /** Month name such as "December", or "N/A" when nothing was spent. */
  month: string
  /** Top category that month, or "N/A". */
  category: string
}

/** The month with the most spending in a report period, as the frontend uses it. */
export interface BiggestSpending {
  /** Total spent in that month. */
  amount: number
  /** Month name such as "December"; null when nothing was spent in the period. */
  month: string | null
  /** Category with the most spending that month; null if there is none. */
  category: string | null
}

/** One row of GET /monthly-spending/{months}, exactly as the API sends it. */
export interface MonthlySpendingDto {
  /** YYYY-MM-DD of the first day of the month (or week, for a one-month report). */
  start_date: string
  /** YYYY-MM-DD of the last day. */
  end_date: string
  income: number
  expenses: number
  saved: number
  /** saved / income as a decimal (0.25 = 25%), or null without income. */
  savings_rate: number | null
}

/** One month (or week) of income and expenses, as the frontend uses it. */
export interface MonthlySpending {
  /** YYYY-MM-DD of the first day. */
  from: string
  /** YYYY-MM-DD of the last day. */
  to: string
  income: number
  expenses: number
  saved: number
  /** Share of income kept, as a percentage (25 = 25%), or null without income. */
  savingsRate: number | null
}

/** One row of GET /where-money-went/{months}, exactly as the API sends it. */
export interface WhereMoneyWentDto {
  /** Category name; "Uncategorised" for expenses saved without one. */
  category: string
  amount: number
}

/** Total spent in one category for a report period, as the frontend uses it. */
export interface CategorySpending {
  name: string
  amount: number
}
