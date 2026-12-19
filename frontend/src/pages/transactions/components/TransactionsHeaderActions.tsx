import { DownloadIcon, PlusIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'

interface TransactionsHeaderActionsProps {
  onExport: () => void
  canExport: boolean
  onAddTransaction?: () => void
}

export function TransactionsHeaderActions({
  onExport,
  canExport,
  onAddTransaction,
}: TransactionsHeaderActionsProps) {
  return (
    <>
      <Button variant="secondary" icon={DownloadIcon} onClick={onExport} disabled={!canExport}>
        Export CSV
      </Button>
      <Button icon={PlusIcon} onClick={onAddTransaction}>
        Add transaction
      </Button>
    </>
  )
}
