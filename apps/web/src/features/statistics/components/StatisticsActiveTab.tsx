import dynamic from 'next/dynamic'
import { Skeleton } from '@/components/ui/skeleton'
import type {
  StatisticsDateRangeKey,
  StatisticsTabKey,
} from '../lib/statistics-route-state'

const OverviewTabPanel = dynamic(
  async () => (await import('./overview/OverviewTab')).OverviewTab,
  {
    loading: () => <StatisticsTabFallback />,
  },
)

const OperationsTabPanel = dynamic(
  async () => (await import('./operations/OperationsTab')).OperationsTab,
  {
    loading: () => <StatisticsTabFallback />,
  },
)

const FinancialTabPanel = dynamic(
  async () => (await import('./financial/FinancialTab')).FinancialTab,
  {
    loading: () => <StatisticsTabFallback />,
  },
)

const ClinicalTabPanel = dynamic(
  async () => (await import('./clinical/ClinicalTab')).ClinicalTab,
  {
    loading: () => <StatisticsTabFallback />,
  },
)

interface StatisticsActiveTabProps {
  activeTab: StatisticsTabKey | string | undefined
  dateRange: StatisticsDateRangeKey
  department: string
}

export function StatisticsActiveTab({
  activeTab,
  dateRange,
  department,
}: StatisticsActiveTabProps) {
  const resolvedActiveTab = resolveStatisticsActiveTabKey(activeTab)

  switch (resolvedActiveTab) {
    case 'operations':
      return <OperationsTabPanel dateRange={dateRange} department={department} />
    case 'financial':
      return <FinancialTabPanel dateRange={dateRange} department={department} />
    case 'clinical':
      return <ClinicalTabPanel dateRange={dateRange} department={department} />
    case 'overview':
    default:
      return <OverviewTabPanel dateRange={dateRange} department={department} />
  }
}

export function resolveStatisticsActiveTabKey(
  activeTab: StatisticsTabKey | string | undefined,
): StatisticsTabKey {
  switch (activeTab) {
    case 'operations':
    case 'financial':
    case 'clinical':
    case 'overview':
      return activeTab
    default:
      return 'overview'
  }
}

function StatisticsTabFallback() {
  return (
    <div className="grid gap-5">
      <div className="grid gap-5 lg:grid-cols-7">
        <Skeleton className="h-[300px] rounded-2xl lg:col-span-4" />
        <Skeleton className="h-[300px] rounded-2xl lg:col-span-3" />
      </div>
      <div className="grid gap-5 lg:grid-cols-7">
        <Skeleton className="h-[300px] rounded-2xl lg:col-span-4" />
        <Skeleton className="h-[300px] rounded-2xl lg:col-span-3" />
      </div>
    </div>
  )
}
