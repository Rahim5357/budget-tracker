import { AlertCircleIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Checkbox } from '../../../components/ui/Checkbox'
import { Field } from '../../../components/ui/Field'
import { Input } from '../../../components/ui/Input'
import { Select, type SelectOption } from '../../../components/ui/Select'
import { Skeleton } from '../../../components/ui/Skeleton'
import { BUDGET_ALERT_OPTIONS, BUDGET_PERIOD_OPTIONS, BUDGET_PERIOD_UNITS } from '../constants'
import type { useBudgetForm } from '../hooks/useBudgetForm'
import { getPeriodLabel } from '../utils/budgetForm'

interface SetBudgetCardProps {
  form: ReturnType<typeof useBudgetForm>
  categoryOptions: readonly SelectOption[]
  /** Shows placeholder fields while the page's data loads. */
  isLoading: boolean
}

const FIELD_LABEL_WIDTHS = ['w-[24%]', 'w-[37%]', 'w-[19%]', 'w-[27%]']

/** The side panel for adding a budget. */
export function SetBudgetCard({ form, categoryOptions, isLoading }: SetBudgetCardProps) {
  return (
    <Card className="p-5 tablet:p-6">
      <h2 className="font-display text-section font-semibold text-ink">Set a budget</h2>
      <p className="mt-1 text-[0.875rem] leading-5 text-ink-muted">Get alerted before you overspend.</p>
      {isLoading ? <SetBudgetSkeleton /> : <SetBudgetForm form={form} categoryOptions={categoryOptions} />}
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

interface SetBudgetFormProps {
  form: ReturnType<typeof useBudgetForm>
  categoryOptions: readonly SelectOption[]
}

function SetBudgetForm({ form, categoryOptions }: SetBudgetFormProps) {
  const { categoryRef, limitRef, values, setValue, errors, isSaveUnavailable, handleSubmit } = form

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

      <Field label="Alert me at">
        {(id, labelId) => (
          <Select
            id={id}
            labelledBy={labelId}
            options={BUDGET_ALERT_OPTIONS}
            value={values.alertPercent}
            onValueChange={(percent) => setValue('alertPercent', percent)}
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
        <Button type="submit" className="w-full">
          Save budget
        </Button>
        {/* Always present so the message is announced when it appears. */}
        <div role="status">
          {isSaveUnavailable && (
            <p className="flex items-start gap-2 rounded-control bg-warning-bg px-3.5 py-3 text-helper text-warning-text">
              <AlertCircleIcon className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
              Budgets can’t be saved yet, because the budgets API hasn’t been added. Your entries stay
              here.
            </p>
          )}
        </div>
      </div>
    </form>
  )
}
