import { parseAmount } from '../../../lib/money'
import type { NewTransaction } from '../../../types/transaction'
import { PAYMENT_METHOD_OPTIONS } from '../constants'
import type { TransactionFormErrors, TransactionFormField, TransactionFormValues } from '../types'

/** The database column is NUMERIC(12, 2): ten whole digits at most. */
const MAX_AMOUNT = 9_999_999_999.99

/** API field names (snake_case) for the form fields that differ. */
const API_FIELD_NAMES: Partial<Record<TransactionFormField, string>> = {
  paymentMethod: 'payment_method',
}

const FORM_FIELDS: readonly TransactionFormField[] = [
  'amount',
  'date',
  'description',
  'category',
  'paymentMethod',
  'repeat',
  'receipt',
  'notes',
]

export function createEmptyTransactionForm(today: string): TransactionFormValues {
  return {
    type: 'expense',
    amount: '',
    date: today,
    description: '',
    category: '',
    paymentMethod: PAYMENT_METHOD_OPTIONS[0]?.value ?? '',
    repeat: 'never',
    receipt: '',
    notes: '',
  }
}

/** Checks the form before it is sent. Returns an empty object when everything is fine. */
export function validateTransactionForm(values: TransactionFormValues): TransactionFormErrors {
  const errors: TransactionFormErrors = {}
  const amount = parseAmount(values.amount)

  if (!values.amount.trim()) errors.amount = 'Enter an amount.'
  else if (amount === null) errors.amount = 'Use numbers only, with up to two decimals, like 1250 or 99.50.'
  else if (amount <= 0) errors.amount = 'The amount must be more than zero.'
  else if (amount > MAX_AMOUNT) errors.amount = 'That amount is too large.'

  if (!values.date) errors.date = 'Pick a date.'
  if (!values.description.trim()) errors.description = 'Describe what this was for.'
  if (!values.category) errors.category = 'Choose a category.'
  if (!values.paymentMethod) errors.paymentMethod = 'Choose how it was paid.'

  return errors
}

/** Turns valid form values into the transaction to save. Call only after validation passes. */
export function toNewTransaction(values: TransactionFormValues): NewTransaction {
  const notes = values.notes.trim()
  return {
    type: values.type,
    amount: parseAmount(values.amount) ?? 0,
    date: values.date,
    description: values.description.trim(),
    category: values.category,
    paymentMethod: values.paymentMethod,
    repeat: values.repeat,
    receipt: values.receipt || null,
    notes: notes || null,
  }
}

/**
 * Moves the server's 422 messages (keyed by API field name) onto the matching form fields.
 * Messages for fields the form doesn't show are dropped; the caller then shows a general error.
 */
export function toFormErrors(apiFieldErrors: Record<string, string>): TransactionFormErrors {
  const errors: TransactionFormErrors = {}
  for (const field of FORM_FIELDS) {
    const message = apiFieldErrors[API_FIELD_NAMES[field] ?? field]
    if (message) errors[field] = message
  }
  return errors
}
