import type { Ref } from 'react'
import { CheckCircleIcon, XIcon } from '../../../components/icons'
import { IconButton } from '../../../components/ui/IconButton'
import { formatDayMonthYear } from '../../../lib/format'
import type { Transaction } from '../../../types/transaction'

interface TransactionAddedNoticeProps {
  transaction: Transaction
  /** True when the current filters leave the new transaction out of the table. */
  isHiddenByFilters: boolean
  onClearFilters: () => void
  onDismiss: () => void
  ref?: Ref<HTMLDivElement>
}

/** Confirms a save. Render it inside an always-present live region so it is announced. */
export function TransactionAddedNotice({
  transaction,
  isHiddenByFilters,
  onClearFilters,
  onDismiss,
  ref,
}: TransactionAddedNoticeProps) {
  return (
    // Focusable from script only, for when the button that opened the dialog has gone.
    <div ref={ref} tabIndex={-1} className="flex items-start gap-3 rounded-card border border-primary/20 bg-primary-tint px-4 py-3 text-[0.875rem] leading-5 text-ink outline-none">
      <CheckCircleIcon className="mt-0.5 size-[18px] shrink-0 text-primary" strokeWidth={2} />
      <p className="min-w-0 flex-1 pt-px">
        <span className="font-semibold">Transaction added.</span> “{transaction.description}” on{' '}
        {formatDayMonthYear(transaction.date)}
        {isHiddenByFilters && (
          <>
            {' '}
            is outside the current filters.{' '}
            <button
              type="button"
              onClick={onClearFilters}
              className="font-semibold text-primary underline underline-offset-2 hover:text-primary-hover focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Clear filters
            </button>
          </>
        )}
        {!isHiddenByFilters && ' is now in the list.'}
      </p>
      <IconButton icon={XIcon} label="Dismiss" onClick={onDismiss} className="-my-1 -mr-1.5 shrink-0" />
    </div>
  )
}
