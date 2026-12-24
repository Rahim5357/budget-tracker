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
import {
  useGetBiggestSpendingQuery,
  useGetMonthlySpendingQuery,
  useGetTotalIncomeQuery,
  useGetTotalSpendingQuery,
  useGetWhereMoneyWentQuery,
} from '../../services/reportsApi'
import { useGetTransactionsQuery } from '../../services/transactionsApi'
import type { Transaction } from '../../types/transaction'
import { IncomeExpenseChart } from './components/IncomeExpenseChart'
import { IncomeExpenseChartLoading } from './components/IncomeExpenseChartLoading'
import { ReportsLoading } from './components/ReportsLoading'
import { EmptyPeriodCard, NoIncomeCard, NoReportCard, ReportErrorCard } from './components/ReportStates'
import { ReportSummaryCards } from './components/ReportSummaryCards'
import { ReportTable } from './components/ReportTable'
import { ReportTableLoading } from './components/ReportTableLoading'
import { SectionErrorCard } from './components/SectionErrorCard'
import { SpendingDonut } from './components/SpendingDonut'
import { SpendingDonutLoading } from './components/SpendingDonutLoading'
import { DEFAULT_REPORT_PERIOD, REPORT_PERIOD_MONTHS, REPORT_PERIOD_OPTIONS } from './constants'
import type { ReportPeriod } from './types'
import {
  buildReport,
  formatReportRange,
  getCategoryColors,
  getCategoryShares,
  getEmptyPeriodHelp,
  toReportCsvRows,
  withMonthlySpending,
} from './utils/report'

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
  // The Total income, Total spent and Biggest month cards show only the backend's figures.
  const totalIncomeQuery = useGetTotalIncomeQuery(REPORT_PERIOD_MONTHS[period])
  const totalSpendingQuery = useGetTotalSpendingQuery(REPORT_PERIOD_MONTHS[period])
  // A one-month report shows its biggest week instead: the backend could only answer "this month".
  const isMonthlyReport = period !== 'month'
  const biggestSpendingQuery = useGetBiggestSpendingQuery(REPORT_PERIOD_MONTHS[period], { skip: !isMonthlyReport })
  // "Income vs expenses" and the month-by-month table share one request.
  const monthlySpendingQuery = useGetMonthlySpendingQuery(REPORT_PERIOD_MONTHS[period])
  // "Where the money went": amounts per category from the backend.
  const whereMoneyWentQuery = useGetWhereMoneyWentQuery(REPORT_PERIOD_MONTHS[period])
  // The loading screen covers the first load of every request. If only a total fails,
  // the rest of the report still shows and its card says so.
  const isLoading =
    transactionsQuery.isLoading ||
    totalIncomeQuery.isLoading ||
    totalSpendingQuery.isLoading ||
    biggestSpendingQuery.isLoading ||
    monthlySpendingQuery.isLoading ||
    whereMoneyWentQuery.isLoading
  // After a period change, currentData is empty until that period's figure arrives:
  // each card shows its own skeleton meanwhile instead of the previous period's number.
  const isIncomeLoading = totalIncomeQuery.isFetching && !totalIncomeQuery.currentData
  const isSpendingLoading = totalSpendingQuery.isFetching && !totalSpendingQuery.currentData
  const isBiggestLoading = biggestSpendingQuery.isFetching && !biggestSpendingQuery.currentData
  // The chart and the table show their own skeletons the same way.
  const isMonthlyLoading = monthlySpendingQuery.isFetching && !monthlySpendingQuery.currentData
  const isWhereMoneyWentLoading = whereMoneyWentQuery.isFetching && !whereMoneyWentQuery.currentData

  const report = useMemo(() => buildReport(transactions, period, today), [transactions, period, today])
  const hasTransactions = transactions.length > 0
  const hasReport = report.transactionCount > 0
  // The report with its chart and table rows from GET /monthly-spending; null until they arrive.
  const monthlyRows = monthlySpendingQuery.currentData
  const monthlyReport = useMemo(
    () => (monthlyRows ? withMonthlySpending(report, monthlyRows, today) : null),
    [report, monthlyRows, today],
  )
  // Donut colours go to the biggest categories of all time, worked out from the transactions,
  // so a category keeps its colour whichever period is shown. The amounts come from the API.
  const categoryColors = useMemo(() => getCategoryColors(transactions), [transactions])
  const categoryRows = whereMoneyWentQuery.currentData
  const donut = useMemo(() => {
    if (!categoryRows) return null
    const total = Math.round(categoryRows.reduce((sum, row) => sum + row.amount, 0) * 100) / 100
    return { total, categories: getCategoryShares(categoryRows, categoryColors, total) }
  }, [categoryRows, categoryColors])
  const tableTitle = report.bucketUnit === 'week' ? 'Week by week' : 'Month by month'
  const retryMonthly = () => void monthlySpendingQuery.refetch()

  const downloadCsv = () => {
    if (!monthlyReport) return
    downloadTextFile(
      `report-${monthlyReport.from.slice(0, 7)}-to-${monthlyReport.to.slice(0, 7)}.csv`,
      toCsv(toReportCsvRows(monthlyReport)),
    )
  }

  const renderChart = () => {
    if (isMonthlyLoading) return <IncomeExpenseChartLoading />
    if (!monthlyReport) {
      return <SectionErrorCard title="Income vs expenses" onRetry={retryMonthly} isRetrying={monthlySpendingQuery.isFetching} />
    }
    return <IncomeExpenseChart buckets={monthlyReport.buckets} />
  }

  const renderDonut = () => {
    if (isWhereMoneyWentLoading) return <SpendingDonutLoading />
    if (!donut) {
      return (
        <SectionErrorCard
          title="Where the money went"
          onRetry={() => void whereMoneyWentQuery.refetch()}
          isRetrying={whereMoneyWentQuery.isFetching}
        />
      )
    }
    return <SpendingDonut categories={donut.categories} total={donut.total} />
  }

  const renderTable = () => {
    if (isMonthlyLoading) return <ReportTableLoading title={tableTitle} />
    if (!monthlyReport) {
      return <SectionErrorCard title={tableTitle} onRetry={retryMonthly} isRetrying={monthlySpendingQuery.isFetching} />
    }
    return <ReportTable report={monthlyReport} onDownloadCsv={downloadCsv} />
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
        <ReportSummaryCards
          report={report}
          totalIncome={totalIncomeQuery.currentData}
          totalSpending={totalSpendingQuery.currentData}
          isIncomeLoading={isIncomeLoading}
          isSpendingLoading={isSpendingLoading}
          biggestSpending={biggestSpendingQuery.currentData}
          isBiggestLoading={isBiggestLoading}
        />
        {/* Same source as the Total saved card, so the two always agree. */}
        {totalIncomeQuery.currentData && totalIncomeQuery.currentData.total <= 0 && <NoIncomeCard />}
        {/* Side by side on desktop, both cards as tall as the taller one. */}
        <div className="grid gap-5 desktop:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          {renderChart()}
          {renderDonut()}
        </div>
        {renderTable()}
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
