import { PencilIcon, TrashIcon } from '../../../components/icons'
import { Chip } from '../../../components/ui/Chip'
import { IconButton } from '../../../components/ui/IconButton'
import { cn } from '../../../lib/cn'
import { capitalize, formatShortDate, formatSignedCurrency } from '../../../lib/format'
import type { Transaction } from '../../../types/transaction'
import { isIncome } from '../../../lib/transactionKind'
import { getSignedAmount } from '../utils/transactionAmount'
import { BODY_CELL_CLASSES } from './tableStyles'

interface TransactionRowProps {
  transaction: Transaction
  /** Leave out until the API supports editing; the button then shows as unavailable. */
  onEdit?: (transaction: Transaction) => void
  /** Leave out until the API supports deleting; the button then shows as unavailable. */
  onDelete?: (transaction: Transaction) => void
}

export function TransactionRow({ transaction, onEdit, onDelete }: TransactionRowProps) {
  const income = isIncome(transaction)

  return (
    <tr className="border-t border-line first:border-t-0">
      <td className={cn(BODY_CELL_CLASSES, 'whitespace-nowrap text-ink-muted')}>
        <time dateTime={transaction.date}>{formatShortDate(transaction.date)}</time>
      </td>
      <td className={cn(BODY_CELL_CLASSES, 'font-medium text-ink')}>
        {transaction.description}
        {transaction.notes && (
          <span className="mt-0.5 block text-helper font-normal text-ink-muted">{transaction.notes}</span>
        )}
      </td>
      <td className={BODY_CELL_CLASSES}>
        <Chip tone={income ? 'primary' : 'neutral'}>{transaction.category}</Chip>
      </td>
      <td className={cn(BODY_CELL_CLASSES, 'whitespace-nowrap text-ink-secondary')}>
        {transaction.paymentMethod}
      </td>
      <td className={cn(BODY_CELL_CLASSES, income ? 'font-medium text-primary' : 'text-ink-secondary')}>
        {capitalize(transaction.type)}
      </td>
      <td
        className={cn(
          BODY_CELL_CLASSES,
          'text-right font-semibold whitespace-nowrap tabular-nums',
          income ? 'text-primary' : 'text-ink',
        )}
      >
        {formatSignedCurrency(getSignedAmount(transaction))}
      </td>
      <td className={cn(BODY_CELL_CLASSES, 'py-0 text-right')}>
        <div className="inline-flex gap-1">
          <IconButton
            icon={PencilIcon}
            label={`Edit ${transaction.description}`}
            disabled={!onEdit}
            onClick={() => onEdit?.(transaction)}
          />
          <IconButton
            icon={TrashIcon}
            label={`Delete ${transaction.description}`}
            disabled={!onDelete}
            onClick={() => onDelete?.(transaction)}
            className="hover:text-danger"
          />
        </div>
      </td>
    </tr>
  )
}
