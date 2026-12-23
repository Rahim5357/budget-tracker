import { useId, useMemo, useState } from 'react'
import { DownloadIcon } from '../../components/icons'
import { PageContainer } from '../../components/layout/PageContainer'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { RadioGroup } from '../../components/ui/RadioGroup'
import { Skeleton } from '../../components/ui/Skeleton'
import { ROUTES } from '../../constants/routes'
import { downloadTextFile, toCsv } from '../../lib/csv'
import { todayIsoDate } from '../../lib/date'
import { getApiErrorMessage } from '../../services/apiError'
import { useGetTotalIncomeQuery } from '../../services/reportsApi'
import { useGetTransactionsQuery } from '../../services/transactionsApi'
import type { Transaction } from '../../types/transaction'
import { IncomeExpenseChart } from './components/IncomeExpenseChart'
import { ReportsLoading } from './components/ReportsLoading'
import { EmptyPeriodCard, NoIncomeCard, NoReportCard, ReportErrorCard } from './components/ReportStates'
import { ReportSummaryCards } from './components/ReportSummaryCards'
import { ReportSummaryCardsLoading } from './components/ReportSummaryCardsLoading'
import { ReportTable } from './components/ReportTable'
import { SpendingDonut } from './components/SpendingDonut'
import { DEFAULT_REPORT_PERIOD, REPORT_PERIOD_MONTHS, REPORT_PERIOD_OPTIONS } from './constants'
import type { ReportPeriod } from './types'
import { buildReport, formatReportRange, getEmptyPeriodHelp, toReportCsvRows } from './utils/report'

const NO_TRANSACTIONS: readonly Transaction[] = []
const INTRO = 'Your totals, trends and categories over time'

function getErrorStatus(error: unknown): number | null {
  if (typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number') {
    return error.status
  }
  return null
}

/** Reports are worked out in the browser from all transactions (GET /transactions). */
export default function ReportsPage() {
  const transactionsQuery = useGetTransactionsQuery()
  const transactions = transactionsQuery.data ?? NO_TRANSACTIONS
  const [today] = useState(todayIsoDate)
  const [period, setPeriod] = useState<ReportPeriod>(DEFAULT_REPORT_PERIOD)
  const periodLabelId = useId()
  // The Total income card shows only the backend's figure.
  const totalIncomeQuery = useGetTotalIncomeQuery(REPORT_PERIOD_MONTHS[period])
  // The loading screen covers the first load of both requests. If only total income fails,
  // the rest of the report still shows and the card says so.
  const isLoading = transactionsQuery.isLoading || totalIncomeQuery.isLoading
  // After a period change, currentData is empty until that period's figures arrive:
  // the cards show their own loader meanwhile instead of the previous period's numbers.
  const isTotalsLoading = totalIncomeQuery.isFetching && !totalIncomeQuery.currentData

  const report = useMemo(() => buildReport(transactions, period, today), [transactions, period, today])
  const hasTransactions = transactions.length > 0
  const hasReport = report.transactionCount > 0

  const downloadCsv = () => {
    downloadTextFile(`report-${report.from.slice(0, 7)}-to-${report.to.slice(0, 7)}.csv`, toCsv(toReportCsvRows(report)))
  }

  const renderActions = () => {
    if (transactionsQuery.isError) return null
    if (isLoading) {
      return (
        <div aria-hidden="true" className="flex gap-3 animate-pulse motion-reduce:animate-none">
          <Skeleton shape="control" className="h-12 w-80 max-w-[60vw]" />
          <Skeleton shape="control" className="h-12 w-40" />
        </div>
      )
    }
    return (
      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <span id={periodLabelId} className="sr-only">
          Report period
        </span>
        <RadioGroup variant="segmented" labelledBy={periodLabelId} options={REPORT_PERIOD_OPTIONS} value={period} onValueChange={setPeriod} />
        {/* The browser's print dialog saves the page as a PDF; print styles hide the menu and controls. */}
        <Button variant="secondary" icon={DownloadIcon} onClick={() => window.print()} disabled={!hasReport}>
          Download PDF
        </Button>
      </div>
    )
  }

  const renderBody = () => {
    if (isLoading) return <ReportsLoading />
    if (transactionsQuery.isError) {
      return (
        <ReportErrorCard
          message={getApiErrorMessage(transactionsQuery.error)}
          status={getErrorStatus(transactionsQuery.error)}
          onRetry={() => void transactionsQuery.refetch()}
          isRetrying={transactionsQuery.isFetching}
        />
      )
    }
    if (!hasTransactions) return <NoReportCard />
    if (!hasReport) {
      const help = getEmptyPeriodHelp(transactions, period, today)
      return <EmptyPeriodCard hint={help.hint} suggestedPeriod={help.suggestedPeriod} onShowPeriod={setPeriod} />
    }
    return (
      <div className="flex flex-col gap-5">
        {isTotalsLoading ? (
          <ReportSummaryCardsLoading />
        ) : (
          <ReportSummaryCards report={report} totalIncome={totalIncomeQuery.currentData} />
        )}
        {report.income <= 0 && <NoIncomeCard />}
        <div className="grid gap-5 desktop:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] desktop:items-start">
          <IncomeExpenseChart buckets={report.buckets} />
          <SpendingDonut categories={report.categories} total={report.expenses} />
        </div>
        <ReportTable report={report} onDownloadCsv={downloadCsv} />
      </div>
    )
  }

  const showIntro = !isLoading && !transactionsQuery.isError && !hasTransactions

  return (
    <PageContainer width="wide">
      <PageHeader
        title={ROUTES.reports.title}
        subtitle={showIntro ? INTRO : formatReportRange(period, today)}
        actions={renderActions()}
      />
      <div aria-busy={isLoading}>{renderBody()}</div>
    </PageContainer>
  )
}
