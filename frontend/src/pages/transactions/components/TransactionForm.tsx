import { useMemo } from 'react'
import { AlertCircleIcon } from '../../../components/icons'
import { AmountInput } from '../../../components/ui/AmountInput'
import { Button, ButtonLink } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DatePicker } from '../../../components/ui/DatePicker'
import { Field } from '../../../components/ui/Field'
import { Input } from '../../../components/ui/Input'
import { RadioGroup } from '../../../components/ui/RadioGroup'
import { Select, type SelectOption } from '../../../components/ui/Select'
import { Textarea } from '../../../components/ui/Textarea'
import { ROUTES } from '../../../constants/routes'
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
import { getCategoryChoices } from '../utils/transactionForm'
import { ReceiptPicker } from './ReceiptPicker'

interface TransactionFormProps {
  form: ReturnType<typeof useAddTransactionForm>
  /** Existing transactions, whose categories are offered too. Empty while loading. */
  transactions: readonly Transaction[]
}

export function TransactionForm({ form, transactions }: TransactionFormProps) {
  const { formRef, values, setValue, errors, submitError, isSaving, handleSubmit } = form

  const categoryOptions = useMemo<SelectOption[]>(
    () =>
      getCategoryChoices(values.type, transactions).map((category) => ({
        value: category,
        label: category,
      })),
    [values.type, transactions],
  )

  // Expense and income have different categories, so a choice that no longer fits is cleared.
  const changeType = (type: TransactionKind) => {
    setValue('type', type)
    if (!getCategoryChoices(type, transactions).includes(values.category)) setValue('category', '')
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
          {(_id, labelId, describedBy) => (
            <RadioGroup
              labelledBy={labelId}
              options={categoryOptions}
              value={values.category}
              onValueChange={(category) => setValue('category', category)}
              describedBy={describedBy}
              invalid={Boolean(errors.category)}
            />
          )}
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
