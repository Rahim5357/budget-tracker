import { PageContainer } from '../components/layout/PageContainer'
import { PageHeader } from '../components/layout/PageHeader'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'

interface ComingSoonPageProps {
  title: string
}

/** Stand-in for screens that have not been built yet, so every menu link leads somewhere. */
export default function ComingSoonPage({ title }: ComingSoonPageProps) {
  return (
    <PageContainer width="wide">
      <PageHeader title={title} />
      <Card className="px-5 py-12">
        <EmptyState title="Coming soon" description={`The ${title} screen is on its way.`} />
      </Card>
    </PageContainer>
  )
}
