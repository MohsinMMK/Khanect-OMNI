'use client'

import dynamic from 'next/dynamic'
import { Skeleton } from '@/components/ui/skeleton'

const RevenueTrendChartPanel = dynamic(
  async () => (await import('./RevenueTrendChart')).RevenueTrendChart,
  {
    loading: () => <StatisticsChartCardFallback className="h-[396px]" />,
    ssr: false,
  },
)

const CostAnalysisChartPanel = dynamic(
  async () => (await import('./CostAnalysisChart')).CostAnalysisChart,
  {
    loading: () => <StatisticsChartCardFallback className="h-[396px]" />,
    ssr: false,
  },
)

const InsuranceClaimsCardPanel = dynamic(
  async () => (await import('./InsuranceClaimsCard')).InsuranceClaimsCard,
  {
    loading: () => <StatisticsChartCardFallback className="h-[320px]" />,
    ssr: false,
  },
)

export function FinancialRevenueTrendPanel() {
  return <RevenueTrendChartPanel />
}

export function FinancialCostAnalysisPanel() {
  return <CostAnalysisChartPanel />
}

export function FinancialInsuranceClaimsPanel() {
  return <InsuranceClaimsCardPanel />
}

function StatisticsChartCardFallback({ className }: { className: string }) {
  return <Skeleton className={`${className} w-full rounded-2xl`} />
}
