'use client'

import dynamic from 'next/dynamic'
import { Skeleton } from '@/components/ui/skeleton'

const ReadmissionChartPanel = dynamic(
  async () => (await import('./ReadmissionChart')).ReadmissionChart,
  {
    loading: () => <StatisticsChartCardFallback className="h-[396px]" />,
    ssr: false,
  },
)

const DiagnosisTrendsChartPanel = dynamic(
  async () => (await import('./DiagnosisTrendsChart')).DiagnosisTrendsChart,
  {
    loading: () => <StatisticsChartCardFallback className="h-[396px]" />,
    ssr: false,
  },
)

const TreatmentSuccessCardPanel = dynamic(
  async () => (await import('./TreatmentSuccessCard')).TreatmentSuccessCard,
  {
    loading: () => <StatisticsChartCardFallback className="h-[320px]" />,
    ssr: false,
  },
)

export function ClinicalReadmissionPanel() {
  return <ReadmissionChartPanel />
}

export function ClinicalDiagnosisTrendsPanel() {
  return <DiagnosisTrendsChartPanel />
}

export function ClinicalTreatmentSuccessPanel() {
  return <TreatmentSuccessCardPanel />
}

function StatisticsChartCardFallback({ className }: { className: string }) {
  return <Skeleton className={`${className} w-full rounded-2xl`} />
}
