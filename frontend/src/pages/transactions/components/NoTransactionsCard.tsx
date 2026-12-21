import { PlusIcon, UploadIcon } from '../../../components/icons'
import { Button, ButtonLink } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { EmptyState } from '../../../components/ui/EmptyState'
import { ROUTES } from '../../../constants/routes'
import { CSV_EXAMPLE_URL } from '../constants'
import { TransactionsIllustration } from './TransactionsIllustration'

interface NoTransactionsCardProps {
  onImportCsv?: () => void
}

export function NoTransactionsCard({ onImportCsv }: NoTransactionsCardProps) {
  return (
    <Card className="px-5 py-12 tablet:px-8 tablet:py-16">
      <EmptyState
        size="lg"
        media={<TransactionsIllustration />}
        title="No transactions yet"
        description="Add your first expense or income, or bring in your bank statement. Your budgets and reports fill in as soon as there’s something to count."
        actions={
          <>
            <ButtonLink icon={PlusIcon} to={ROUTES.addTransaction.path}>
              Add transaction
            </ButtonLink>
            <Button variant="secondary" icon={UploadIcon} onClick={onImportCsv}>
              Import CSV
            </Button>
          </>
        }
        footnote={
          <>
            CSV needs date, description and amount columns.{' '}
            <a
              href={CSV_EXAMPLE_URL}
              download
              className="font-medium text-primary underline underline-offset-2 hover:text-primary-hover focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              See an example file
            </a>
          </>
        }
      />
    </Card>
  )
}
