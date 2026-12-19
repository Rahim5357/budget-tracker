import { PageContainer } from '../../components/layout/PageContainer'
import { PageHeader } from '../../components/layout/PageHeader'
import { TwoPanelGrid } from '../../components/layout/TwoPanelGrid'
import { ROUTES } from '../../constants/routes'
import { navigate } from '../../router/history'
import { NoBudgetsCard } from './components/NoBudgetsCard'
import { NoFilterMatchesCard } from './components/NoFilterMatchesCard'
import { NoTransactionsCard } from './components/NoTransactionsCard'
import { SAMPLE_ACTIVE_FILTERS } from './constants'
import { useActiveFilters } from './useActiveFilters'

/** Transactions screen in its empty states: nothing recorded, no filter matches, no budgets. */
export default function TransactionsPage() {
  const { filters, clearFilters } = useActiveFilters(SAMPLE_ACTIVE_FILTERS)

  return (
    <PageContainer width="wide">
      <PageHeader title={ROUTES.transactions.title} subtitle="Every rupee in and out" />
      <NoTransactionsCard />
      <TwoPanelGrid
        main={<NoFilterMatchesCard filters={filters} onClearFilters={clearFilters} />}
        side={<NoBudgetsCard onCreateBudget={() => navigate(ROUTES.budgets.path)} />}
      />
    </PageContainer>
  )
}
