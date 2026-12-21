import { useRef, useState, type FormEvent } from 'react'
import { getApiErrorMessage, getApiFieldErrors } from '../../../services/apiError'
import { useCreateBudgetMutation } from '../../../services/budgetsApi'
import type { Budget } from '../../../types/budget'
import type { BudgetFormErrors, BudgetFormValues } from '../types'
import {
  createEmptyBudgetForm,
  findDuplicateBudget,
  getDuplicateBudgetMessage,
  toBudgetFormErrors,
  toNewBudget,
  validateBudgetForm,
} from '../utils/budgetForm'

export type SetBudgetFormValue = <K extends keyof BudgetFormValues>(
  key: K,
  value: BudgetFormValues[K],
) => void

const CONFLICT_STATUS = 409

function isConflict(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'status' in error && error.status === CONFLICT_STATUS
}

/**
 * State and submit logic for the Set a budget form. Checks the values in the browser
 * first (including an existing budget for the same category and period), then shows
 * any problems the API reports in the same places.
 */
export function useBudgetForm(budgets: readonly Budget[]) {
  const categoryRef = useRef<HTMLButtonElement>(null)
  const limitRef = useRef<HTMLInputElement>(null)
  const [values, setValues] = useState(createEmptyBudgetForm)
  const [errors, setErrors] = useState<BudgetFormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [savedBudget, setSavedBudget] = useState<Budget | null>(null)
  const [createBudget, { isLoading: isSaving }] = useCreateBudgetMutation()

  const clearError = (field: keyof BudgetFormErrors) => {
    setErrors((previous) => {
      if (!previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
  }

  const setValue: SetBudgetFormValue = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }))
    setSubmitError(null)
    setSavedBudget(null)
    // A duplicate is about the category and period together, so changing either clears it.
    if (key === 'period') clearError('category')
    if (key === 'category' || key === 'limit') clearError(key)
  }

  /** "Create a budget": start at the category field. */
  const focusCategory = () => categoryRef.current?.focus()

  /** A quick-start chip: fill in the category and go straight to the limit. */
  const startWithCategory = (category: string) => {
    setValue('category', category)
    limitRef.current?.focus()
  }

  const showErrors = (nextErrors: BudgetFormErrors) => {
    setErrors(nextErrors)
    if (nextErrors.category) categoryRef.current?.focus()
    else if (nextErrors.limit) limitRef.current?.focus()
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSaving) return
    setSubmitError(null)
    setSavedBudget(null)

    const clientErrors = validateBudgetForm(values)
    const duplicate = clientErrors.category ? undefined : findDuplicateBudget(budgets, values)
    if (duplicate) clientErrors.category = getDuplicateBudgetMessage(duplicate.category, duplicate.period)
    if (Object.keys(clientErrors).length > 0) {
      showErrors(clientErrors)
      return
    }

    try {
      const saved = await createBudget(toNewBudget(values)).unwrap()
      setErrors({})
      // Keep the period and alert level, which people tend to reuse for the next budget.
      setValues((previous) => ({ ...createEmptyBudgetForm(), period: previous.period, alertPercent: previous.alertPercent }))
      setSavedBudget(saved)
    } catch (error) {
      // Someone else (another tab) saved the same budget first.
      if (isConflict(error)) {
        showErrors({ category: getApiErrorMessage(error) })
        return
      }
      const serverErrors = toBudgetFormErrors(getApiFieldErrors(error))
      if (Object.keys(serverErrors).length > 0) showErrors(serverErrors)
      else setSubmitError(getApiErrorMessage(error))
    }
  }

  return {
    categoryRef,
    limitRef,
    values,
    setValue,
    errors,
    submitError,
    savedBudget,
    dismissSaved: () => setSavedBudget(null),
    isSaving,
    focusCategory,
    startWithCategory,
    handleSubmit,
  }
}
