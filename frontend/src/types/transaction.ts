/** A transaction exactly as the API sends it (snake_case, ISO date string). */
export interface TransactionDto {
  id: string
  type: string
  date: string
  description: string
  category: string
  payment_method: string
  amount: number
  repeat: string
  receipt: string | null
  notes: string | null
}

/** A transaction as the frontend uses it. */
export interface Transaction {
  id: string
  type: string
  /** Calendar date in YYYY-MM-DD form. */
  date: string
  description: string
  category: string
  paymentMethod: string
  amount: number
  repeat: string
  receipt: string | null
  notes: string | null
}
