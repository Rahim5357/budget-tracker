import type { ReactNode } from 'react'
import { AlertCircleIcon, BellIcon, CheckCircleIcon, TagIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Checkbox } from '../../../components/ui/Checkbox'
import { Field } from '../../../components/ui/Field'
import { Input } from '../../../components/ui/Input'
import { Select, type SelectOption } from '../../../components/ui/Select'
import { SelectAddOption } from '../../../components/ui/SelectAddOption'
import { Skeleton } from '../../../components/ui/Skeleton'
import { formatCurrency } from '../../../lib/format'
import { BUDGET_PERIOD_OPTIONS, BUDGET_PERIOD_UNITS } from '../constants'
import type { useBudgetForm } from '../hooks/useBudgetForm'
import { getPeriodLabel, parseAlertPercent } from '../utils/budgetForm'

interface SetBudgetCardProps {
  form: ReturnType<typeof useBudgetForm>
  categoryOptions: readonly SelectOption[]
  /** Adds a category from the menu's "New category" row and selects it. */
  onAddCategory: (name: string) => void
  /** Why the saved categories couldn't be loaded, if they couldn't. */
  categoriesError: string | null
  /** The saved alert levels, as "Alert me at" choices. */
  alertOptions: readonly SelectOption[]
  /** Adds an alert level from the menu's "Custom percentage" row and selects it. Gets a checked percentage. */
  onAddAlert: (percent: number) => void
  /** Why the saved alert levels couldn't be loaded, if they couldn't. */
  alertsError: string | null
  /** Shows placeholder fields while the page's data loads. */
  isLoading: boolean
}

const FIELD_LABEL_WIDTHS = ['w-[24%]', 'w-[37%]', 'w-[19%]', 'w-[27%]']

/** The side panel for adding a budget. */
export function SetBudgetCard({ isLoading, ...formProps }: SetBudgetCardProps) {
  return (
    <Card clip={false} className="p-5 tablet:p-6">
      <h2 className="font-display text-section font-semibold text-ink">Set a budget</h2>
      <p className="mt-1 text-[0.875rem] leading-5 text-ink-muted">Get alerted before you overspend.</p>
      {isLoading ? (
        <SetBudgetSkeleton />
      ) : (
        <SetBudgetForm {...formProps} />
      )}
    </Card>
  )
}

function SetBudgetSkeleton() {
  return (
    <div aria-hidden="true" className="mt-5 flex flex-col gap-5 animate-pulse motion-reduce:animate-none">
      {FIELD_LABEL_WIDTHS.map((width) => (
        <div key={width} className="flex flex-col gap-2.5">
          <Skeleton className={`h-3 ${width}`} />
          <Skeleton shape="control" className="h-11 w-full" />
        </div>
      ))}
      <Skeleton shape="control" className="mt-1 h-11 w-full" />
    </div>
  )
}

interface MenuEmptyMessageProps {
  icon: ReactNode
  title: string
  hint: string
  /** Why the list couldn't be loaded. Replaces the icon, title and hint with an error. */
  error: string | null
  errorTitle: string
}

/** What a menu shows when it has no options: none saved yet, or the list failed to load. */
function MenuEmptyMessage({ icon, title, hint, error, errorTitle }: MenuEmptyMessageProps) {
  return (
    <div className="flex flex-col items-center px-4 pt-5 pb-4 text-center">
      <span
        className={
          error
            ? 'flex size-12 items-center justify-center rounded-control bg-danger-bg text-danger'
            : 'flex size-12 items-center justify-center rounded-control bg-primary-tint text-primary'
        }
      >
        {error ? <AlertCircleIcon className="size-6" strokeWidth={2} /> : icon}
      </span>
      <p className="mt-3 text-body font-semibold text-ink">{error ? errorTitle : title}</p>
      <p className="mt-1 max-w-64 text-helper text-ink-muted">{error ? `${error} You can still add one below.` : hint}</p>
    </div>
  )
}

type SetBudgetFormProps = Omit<SetBudgetCardProps, 'isLoading'>

function SetBudgetForm({
  form,
  categoryOptions,
  onAddCategory,
  categoriesError,
  alertOptions,
  onAddAlert,
  alertsError,
}: SetBudgetFormProps) {
  const { categoryRef, limitRef, values, setValue, errors, submitError, savedBudget, isSaving, handleSubmit } = form

  const addAlertPercent = (text: string) => {
    const percent = parseAlertPercent(text)
    if (percent !== null) onAddAlert(percent)
  }

  return (
    <form noValidate aria-label="Set a budget" onSubmit={handleSubmit} className="mt-5 flex flex-col gap-5">
      <Field label="Category" error={errors.category}>
        {(id, labelId, describedBy) => (
          <Select
            ref={categoryRef}
            id={id}
            labelledBy={labelId}
            placeholder="Choose a category"
            options={categoryOptions}
            value={values.category}
            onValueChange={(category) => setValue('category', category)}
            describedBy={describedBy}
            invalid={Boolean(errors.category)}
            emptyState={
              <MenuEmptyMessage
                icon={<TagIcon className="size-6" strokeWidth={2} />}
                title="No categories yet"
                hint="Create one below to set a budget for it."
                error={categoriesError}
                errorTitle="Couldn’t load categories"
              />
            }
            footer={
              <SelectAddOption
                label="New category"
                inputLabel="New category name"
                placeholder="e.g. Education"
                startOpen={categoryOptions.length === 0}
                onAdd={onAddCategory}
              />
            }
          />
        )}
      </Field>

      <Field label="Period">
        {(id, labelId) => (
          <Select
            id={id}
            labelledBy={labelId}
            options={BUDGET_PERIOD_OPTIONS}
            value={values.period}
            onValueChange={(period) => setValue('period', period)}
          />
        )}
      </Field>

      <Field label={`${getPeriodLabel(values.period)} limit (₹)`} error={errors.limit}>
        {(id, _labelId, describedBy) => (
          <Input
            ref={limitRef}
            id={id}
            name="limit"
            inputMode="decimal"
            autoComplete="off"
            placeholder="e.g. 12000"
            value={values.limit}
            onChange={(event) => setValue('limit', event.target.value)}
            aria-invalid={Boolean(errors.limit) || undefined}
            aria-describedby={describedBy}
            aria-required
            className="tabular-nums"
          />
        )}
      </Field>

      <Field label="Alert me at">
        {(id, labelId) => (
          <Select
            id={id}
            labelledBy={labelId}
            placeholder="Choose an alert level"
            options={alertOptions}
            value={values.alertPercent}
            onValueChange={(percent) => setValue('alertPercent', percent)}
            emptyState={
              <MenuEmptyMessage
                icon={<BellIcon className="size-6" strokeWidth={2} />}
                title="No alert levels yet"
                hint="Add a percentage below and we’ll warn you when spending reaches it."
                error={alertsError}
                errorTitle="Couldn’t load alert levels"
              />
            }
            footer={
              <SelectAddOption
                label="Custom percentage"
                inputLabel="Custom alert percentage, 1 to 100"
                placeholder="e.g. 75"
                inputMode="numeric"
                maxLength={3}
                isValid={(text) => parseAlertPercent(text) !== null}
                startOpen={alertOptions.length === 0}
                onAdd={addAlertPercent}
              />
            }
          />
        )}
      </Field>

      <Checkbox
        label={`Roll unused amount into next ${BUDGET_PERIOD_UNITS[values.period]}`}
        checked={values.rollover}
        onChange={(event) => setValue('rollover', event.target.checked)}
        className="mt-1"
      />

      <div className="flex flex-col gap-3">
        <Button type="submit" disabled={isSaving} className="w-full">
          {isSaving ? 'Saving…' : 'Save budget'}
        </Button>
        {/* Always present so the message is announced when it appears. */}
        <div role="status" className="empty:absolute">
          {savedBudget && (
            <p className="flex items-start gap-2 rounded-control bg-primary-tint px-3.5 py-3 text-helper text-ink">
              <CheckCircleIcon className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={2} />
              <span>
                <span className="font-semibold">Budget saved.</span> {savedBudget.category},{' '}
                {formatCurrency(savedBudget.limit)} a {BUDGET_PERIOD_UNITS[savedBudget.period]}.
              </span>
            </p>
          )}
        </div>
        <div role="alert" className="empty:absolute">
          {submitError && (
            <p className="flex items-start gap-2 rounded-control bg-danger-bg px-3.5 py-3 text-helper text-danger-text">
              <AlertCircleIcon className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
              <span>
                <span className="font-semibold">Couldn’t save the budget.</span> {submitError}
              </span>
            </p>
          )}
        </div>
      </div>
    </form>
  )
}
