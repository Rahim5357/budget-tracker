import { DownloadIcon, PlusIcon } from '../../../components/icons'
import { Button, ButtonLink } from '../../../components/ui/Button'
import { ROUTES } from '../../../constants/routes'

interface TransactionsHeaderActionsProps {
  onExport: () => void
  canExport: boolean
}

export function TransactionsHeaderActions({
  onExport,
  canExport,
}: TransactionsHeaderActionsProps) {
  return (
    <>
      <Button variant="secondary" icon={DownloadIcon} onClick={onExport} disabled={!canExport}>
        Export CSV
      </Button>
      <ButtonLink icon={PlusIcon} to={ROUTES.addTransaction.path}>
        Add transaction
      </ButtonLink>
    </>
  )
}
