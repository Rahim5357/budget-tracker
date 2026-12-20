import { useRef, useState, type FormEvent } from 'react'
import type { BudgetFormErrors, BudgetFormValues } from '../types'
import { createEmptyBudgetForm, validateBudgetForm } from '../utils/budgetForm'

export type SetBudgetFormValue = <K extends keyof BudgetFormValues>(
  key: K,
  value: BudgetFormValues[K],
) => void

/**
 * State for the Set a budget form. There is no budgets API yet, so a valid
 * submit only says so; the values stay in the form.
 */
export function useBudgetForm() {
  const categoryRef = useRef<HTMLButtonElement>(null)
  const limitRef = useRef<HTMLInputElement>(null)
  const [values, setValues] = useState(createEmptyBudgetForm)
  const [errors, setErrors] = useState<BudgetFormErrors>({})
  const [isSaveUnavailable, setIsSaveUnavailable] = useState(false)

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
    setIsSaveUnavailable(false)
    if (key === 'category' || key === 'limit') clearError(key)
  }

  /** "Create a budget": start at the category field. */
  const focusCategory = () => categoryRef.current?.focus()

  /** A quick-start chip: fill in the category and go straight to the limit. */
  const startWithCategory = (category: string) => {
    setValue('category', category)
    limitRef.current?.focus()
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateBudgetForm(values)
    setErrors(nextErrors)

    if (nextErrors.category) categoryRef.current?.focus()
    else if (nextErrors.limit) limitRef.current?.focus()
    else setIsSaveUnavailable(true)
  }

  return {
    categoryRef,
    limitRef,
    values,
    setValue,
    errors,
    isSaveUnavailable,
    focusCategory,
    startWithCategory,
    handleSubmit,
  }
}
