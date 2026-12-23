import { useMemo } from 'react'
import { AlertCircleIcon, TagIcon } from '../../../components/icons'
import { AmountInput } from '../../../components/ui/AmountInput'
import { Button, ButtonLink } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DatePicker } from '../../../components/ui/DatePicker'
import { Field } from '../../../components/ui/Field'
import { Input } from '../../../components/ui/Input'
import { RadioGroup } from '../../../components/ui/RadioGroup'
import { Select, type SelectOption } from '../../../components/ui/Select'
import { Skeleton } from '../../../components/ui/Skeleton'
import { Textarea } from '../../../components/ui/Textarea'
import { ROUTES } from '../../../constants/routes'
import { getCategoryChoices } from '../../../lib/categories'
import type { Transaction } from '../../../types/transaction'
import {
  DESCRIPTION_MAX_LENGTH,
  NOTES_MAX_LENGTH,
  PAYMENT_METHOD_OPTIONS,
  REPEAT_OPTIONS,
  TRANSACTION_KIND_OPTIONS,
} from '../constants'
import type { useAddTransactionForm } from '../hooks/useAddTransactionForm'
import type { TransactionKind } from '../types'
import { ReceiptPicker } from './ReceiptPicker'

interface TransactionFormProps {
  form: ReturnType<typeof useAddTransactionForm>
  /** Existing transactions, whose income categories are offered too. Empty while loading. */
  transactions: readonly Transaction[]
  /** The saved categories (GET /categories), offered for expenses. */
  expenseCategories: readonly string[]
  /** How loading the saved categories is going. */
  expenseCategoriesStatus: ExpenseCategoriesStatus
}

export interface ExpenseCategoriesStatus {
  isLoading: boolean
  /** Why they couldn't be loaded, if they couldn't. */
  error: string | null
  onRetry: () => void
  isRetrying: boolean
}

const CATEGORY_SKELETON_WIDTHS = ['w-28', 'w-24', 'w-32', 'w-20', 'w-28']

export function TransactionForm({ form, transactions, expenseCategories, expenseCategoriesStatus }: TransactionFormProps) {
  const { formRef, values, setValue, errors, submitError, isSaving, handleSubmit } = form

  const categoryOptions = useMemo<SelectOption[]>(
    () =>
      getCategoryChoices(values.type, transactions, expenseCategories).map((category) => ({
        value: category,
        label: category,
      })),
    [values.type, transactions, expenseCategories],
  )

  // Expense and income have different categories, so a choice that no longer fits is cleared.
  const changeType = (type: TransactionKind) => {
    setValue('type', type)
    if (!getCategoryChoices(type, transactions, expenseCategories).includes(values.category)) setValue('category', '')
  }

  return (
    <Card>
      <form
        ref={formRef}
        noValidate
        aria-busy={isSaving}
        aria-label="New transaction"
        onSubmit={(event) => void handleSubmit(event)}
        className="grid gap-6 p-5 tablet:grid-cols-2 tablet:p-7"
      >
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-control border border-danger/20 bg-danger-bg px-3.5 py-3 text-[0.875rem] leading-5 text-danger-text tablet:col-span-2"
          >
            <AlertCircleIcon className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
            <p>
              <span className="font-semibold">Couldn’t save the transaction.</span> {submitError}
            </p>
          </div>
        )}

        <Field label="Type" group className="tablet:col-span-2">
          {(_id, labelId) => (
            <RadioGroup
              variant="segmented"
              labelledBy={labelId}
              options={TRANSACTION_KIND_OPTIONS}
              value={values.type}
              onValueChange={changeType}
            />
          )}
        </Field>

        <Field label="Amount" error={errors.amount} className="tablet:col-span-2">
          {(id, _labelId, describedBy) => (
            <AmountInput
              id={id}
              name="amount"
              placeholder="0"
              value={values.amount}
              onChange={(event) => setValue('amount', event.target.value)}
              aria-invalid={Boolean(errors.amount) || undefined}
              aria-describedby={describedBy}
              aria-required
              // eslint-disable-next-line jsx-a11y/no-autofocus -- the one thing everyone fills in first
              autoFocus
            />
          )}
        </Field>

        <Field label="Date" error={errors.date}>
          {(id, labelId, describedBy) => (
            <DatePicker
              id={id}
              labelledBy={labelId}
              value={values.date}
              onChange={(date) => setValue('date', date)}
              placeholder="Pick a date"
              describedBy={describedBy}
              invalid={Boolean(errors.date)}
            />
          )}
        </Field>

        <Field label="Description" error={errors.description}>
          {(id, _labelId, describedBy) => (
            <Input
              id={id}
              name="description"
              autoComplete="off"
              placeholder="e.g. Dinner order"
              maxLength={DESCRIPTION_MAX_LENGTH}
              value={values.description}
              onChange={(event) => setValue('description', event.target.value)}
              aria-invalid={Boolean(errors.description) || undefined}
              aria-describedby={describedBy}
              aria-required
            />
          )}
        </Field>

        <Field label="Category" group error={errors.category} className="tablet:col-span-2">
          {(_id, labelId, describedBy) =>
            values.type === 'expense' && categoryOptions.length === 0 ? (
              <ExpenseCategoriesMessage status={expenseCategoriesStatus} />
            ) : (
              <RadioGroup
                labelledBy={labelId}
                options={categoryOptions}
                value={values.category}
                onValueChange={(category) => setValue('category', category)}
                describedBy={describedBy}
                invalid={Boolean(errors.category)}
              />
            )
          }
        </Field>

        <Field label="Paid with" group error={errors.paymentMethod} className="tablet:col-span-2">
          {(_id, labelId, describedBy) => (
            <RadioGroup
              labelledBy={labelId}
              options={PAYMENT_METHOD_OPTIONS}
              value={values.paymentMethod}
              onValueChange={(method) => setValue('paymentMethod', method)}
              describedBy={describedBy}
              invalid={Boolean(errors.paymentMethod)}
            />
          )}
        </Field>

        <Field label="Repeat" error={errors.repeat}>
          {(id, labelId, describedBy) => (
            <Select
              id={id}
              labelledBy={labelId}
              options={REPEAT_OPTIONS}
              value={values.repeat}
              onValueChange={(repeat) => setValue('repeat', repeat)}
              describedBy={describedBy}
              invalid={Boolean(errors.repeat)}
            />
          )}
        </Field>

        <Field label="Receipt" optional error={errors.receipt}>
          {(id, _labelId, describedBy) => (
            <ReceiptPicker
              id={id}
              fileName={values.receipt}
              onFileNameChange={(fileName) => setValue('receipt', fileName)}
              describedBy={describedBy}
            />
          )}
        </Field>

        <Field label="Notes" error={errors.notes} className="tablet:col-span-2">
          {(id, _labelId, describedBy) => (
            <Textarea
              id={id}
              name="notes"
              placeholder="Anything to remember about this"
              maxLength={NOTES_MAX_LENGTH}
              value={values.notes}
              onChange={(event) => setValue('notes', event.target.value)}
              aria-invalid={Boolean(errors.notes) || undefined}
              aria-describedby={describedBy}
            />
          )}
        </Field>

        <div className="flex flex-col-reverse gap-3 border-t border-line pt-6 tablet:col-span-2 tablet:flex-row tablet:justify-end">
          <ButtonLink variant="secondary" to={ROUTES.transactions.path}>
            Cancel
          </ButtonLink>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? 'Saving…' : 'Save transaction'}
          </Button>
        </div>
      </form>
    </Card>
  )
}

/** What the expense category field shows with no chips: placeholders while loading, an error, or none saved yet. */
function ExpenseCategoriesMessage({ status }: { status: ExpenseCategoriesStatus }) {
  if (status.isLoading) {
    return (
      <div role="status" className="flex flex-wrap gap-2.5 animate-pulse motion-reduce:animate-none">
        <span className="sr-only">Loading categories…</span>
        {CATEGORY_SKELETON_WIDTHS.map((width, index) => (
          <Skeleton key={index} className={`h-10 ${width}`} />
        ))}
      </div>
    )
  }

  if (status.error) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-control border border-danger/20 bg-danger-bg px-3.5 py-3 tablet:flex-row tablet:items-center tablet:justify-between">
        <p className="flex items-start gap-2 text-helper text-danger-text">
          <AlertCircleIcon className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
          <span>
            <span className="font-semibold">Couldn’t load categories.</span> {status.error}
          </span>
        </p>
        <Button variant="secondary" onClick={status.onRetry} disabled={status.isRetrying} className="shrink-0">
          {status.isRetrying ? 'Retrying…' : 'Try again'}
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-start gap-3 rounded-control border border-dashed border-input-border px-4 py-4 tablet:flex-row tablet:items-center tablet:justify-between">
      <p className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-primary-tint text-primary">
          <TagIcon className="size-5" strokeWidth={2} />
        </span>
        <span>
          <span className="block text-body font-semibold text-ink">No categories yet</span>
          <span className="block text-helper text-ink-muted">Add one on the Budgets page to use it here.</span>
        </span>
      </p>
      <ButtonLink variant="secondary" to={ROUTES.budgets.path} className="shrink-0">
        Add a category
      </ButtonLink>
    </div>
  )
}
