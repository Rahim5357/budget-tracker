import { useEffect, useRef, useState, type FormEvent } from 'react'
import { todayIsoDate } from '../../../lib/date'
import { getApiErrorMessage, getApiFieldErrors } from '../../../services/apiError'
import { useCreateTransactionMutation } from '../../../services/transactionsApi'
import type { Transaction } from '../../../types/transaction'
import type { TransactionFormErrors, TransactionFormField, TransactionFormValues } from '../types'
import {
  createEmptyTransactionForm,
  toFormErrors,
  toNewTransaction,
  validateTransactionForm,
} from '../utils/transactionForm'

export type SetTransactionFormValue = <K extends keyof TransactionFormValues>(
  key: K,
  value: TransactionFormValues[K],
) => void

/** Controls marked wrong: inputs and radio groups use aria-invalid, the date button data-invalid. */
const INVALID_CONTROL_SELECTOR = '[aria-invalid="true"], [data-invalid="true"]'

/** Focuses the first wrong control, or for a radio group its checked (else first) radio. */
function focusFirstInvalid(form: HTMLFormElement | null): void {
  const invalid = form?.querySelector<HTMLElement>(INVALID_CONTROL_SELECTOR)
  if (!invalid) return
  const target =
    invalid.getAttribute('role') === 'radiogroup'
      ? (invalid.querySelector<HTMLInputElement>('input:checked') ??
        invalid.querySelector<HTMLInputElement>('input'))
      : invalid
  target?.focus()
}

/**
 * State and submit logic for the add-transaction form. Checks the values in the
 * browser first, then shows any field errors the API sends back in the same places.
 */
export function useAddTransactionForm(onSaved: (transaction: Transaction) => void) {
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState(() => createEmptyTransactionForm(todayIsoDate()))
  const [errors, setErrors] = useState<TransactionFormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  // Bumped after a failed submit so the first wrong field gets focus once it has re-rendered.
  const [invalidSubmitCount, setInvalidSubmitCount] = useState(0)
  const [createTransaction, { isLoading: isSaving }] = useCreateTransactionMutation()

  useEffect(() => {
    if (invalidSubmitCount === 0) return
    focusFirstInvalid(formRef.current)
  }, [invalidSubmitCount])

  const setValue: SetTransactionFormValue = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }))
    // Editing a field clears its message; the rest wait for the next submit.
    if (key === 'type') return
    const field: TransactionFormField = key
    setErrors((previous) => {
      if (!previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
  }

  const showErrors = (nextErrors: TransactionFormErrors) => {
    setErrors(nextErrors)
    setInvalidSubmitCount((count) => count + 1)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSaving) return
    setSubmitError(null)

    const clientErrors = validateTransactionForm(values)
    if (Object.keys(clientErrors).length > 0) {
      showErrors(clientErrors)
      return
    }

    try {
      const saved = await createTransaction(toNewTransaction(values)).unwrap()
      onSaved(saved)
    } catch (error) {
      const serverErrors = toFormErrors(getApiFieldErrors(error))
      if (Object.keys(serverErrors).length > 0) showErrors(serverErrors)
      else setSubmitError(getApiErrorMessage(error))
    }
  }

  return { formRef, values, setValue, errors, submitError, isSaving, handleSubmit }
}
