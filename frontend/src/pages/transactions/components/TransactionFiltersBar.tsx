import { useMemo } from 'react'
import { Card } from '../../../components/ui/Card'
import { DatePicker } from '../../../components/ui/DatePicker'
import { Field } from '../../../components/ui/Field'
import { Input } from '../../../components/ui/Input'
import { Select, type SelectOption } from '../../../components/ui/Select'
import { ALL_CATEGORIES_OPTION, TYPE_FILTER_OPTIONS } from '../constants'
import type { UpdateTransactionFilter } from '../hooks/useTransactionList'
import type { TransactionFilters } from '../types'

interface TransactionFiltersBarProps {
  filters: TransactionFilters
  categories: readonly string[]
  onFilterChange: UpdateTransactionFilter
}

/**
 * Search, category, type and date range. Stacked on phones with the two dates
 * side by side, two columns on tablets, and a single row on desktop.
 */
export function TransactionFiltersBar({ filters, categories, onFilterChange }: TransactionFiltersBarProps) {
  const categoryOptions = useMemo<SelectOption[]>(
    () => [ALL_CATEGORIES_OPTION, ...categories.map((category) => ({ value: category, label: category }))],
    [categories],
  )

  return (
    <Card aria-label="Filter transactions" clip={false} className="p-4">
      <div className="grid grid-cols-2 gap-3 desktop:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,0.95fr)_minmax(0,0.95fr)]">
        <Field label="Search" className="col-span-2 desktop:col-span-1">
          {(id) => (
            <Input
              id={id}
              type="search"
              placeholder="Description or note"
              value={filters.search}
              onChange={(event) => onFilterChange('search', event.target.value)}
            />
          )}
        </Field>
        <Field label="Category" className="col-span-2 tablet:col-span-1">
          {(id, labelId) => (
            <Select
              id={id}
              labelledBy={labelId}
              options={categoryOptions}
              value={filters.category}
              onValueChange={(category) => onFilterChange('category', category)}
            />
          )}
        </Field>
        <Field label="Type" className="col-span-2 tablet:col-span-1">
          {(id, labelId) => (
            <Select
              id={id}
              labelledBy={labelId}
              options={TYPE_FILTER_OPTIONS}
              value={filters.type}
              onValueChange={(type) => onFilterChange('type', type)}
            />
          )}
        </Field>
        <Field label="From">
          {(id, labelId) => (
            <DatePicker
              id={id}
              labelledBy={labelId}
              value={filters.from}
              rangeStart={filters.from}
              rangeEnd={filters.to}
              onChange={(from) => onFilterChange('from', from)}
            />
          )}
        </Field>
        <Field label="To">
          {(id, labelId) => (
            <DatePicker
              id={id}
              labelledBy={labelId}
              value={filters.to}
              rangeStart={filters.from}
              rangeEnd={filters.to}
              align="end"
              onChange={(to) => onFilterChange('to', to)}
            />
          )}
        </Field>
      </div>
    </Card>
  )
}
