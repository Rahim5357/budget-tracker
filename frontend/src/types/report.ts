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
