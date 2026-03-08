'use client'

import dynamic from 'next/dynamic'
import { Skeleton } from '@/components/ui/skeleton'

const KeyTrendChartPanel = dynamic(
  async () => (await import('./KeyTrendChart')).KeyTrendChart,
  {
    loading: () => <StatisticsChartCardFallback className="h-[396px]" />,
    ssr: false,
  },
)

const DepartmentOverviewChartPanel = dynamic(
  async () => (await import('./DepartmentOverviewChart')).DepartmentOverviewChart,
  {
    loading: () => <StatisticsChartCardFallback className="h-[396px]" />,
    ssr: false,
  },
)

export function OverviewKeyTrendPanel() {
  return <KeyTrendChartPanel />
}

export function OverviewDepartmentOverviewPanel() {
  return <DepartmentOverviewChartPanel />
}

function StatisticsChartCardFallback({ className }: { className: string }) {
  return <Skeleton className={`${className} w-full rounded-2xl`} />
}
