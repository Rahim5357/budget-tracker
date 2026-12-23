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
