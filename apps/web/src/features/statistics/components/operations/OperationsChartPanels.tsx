'use client'

import dynamic from 'next/dynamic'
import { Skeleton } from '@/components/ui/skeleton'

const BedOccupancyChartPanel = dynamic(
  async () => (await import('./BedOccupancyChart')).BedOccupancyChart,
  {
    loading: () => <StatisticsChartCardFallback className="h-[396px]" />,
    ssr: false,
  },
)

const PatientFlowCardPanel = dynamic(
  async () => (await import('./PatientFlowCard')).PatientFlowCard,
  {
    loading: () => <StatisticsChartCardFallback className="h-[320px]" />,
    ssr: false,
  },
)

const DepartmentLoadChartPanel = dynamic(
  async () => (await import('./DepartmentLoadChart')).DepartmentLoadChart,
  {
    loading: () => <StatisticsChartCardFallback className="h-[396px]" />,
    ssr: false,
  },
)

export function OperationsBedOccupancyPanel() {
  return <BedOccupancyChartPanel />
}

export function OperationsPatientFlowPanel() {
  return <PatientFlowCardPanel />
}

export function OperationsDepartmentLoadPanel() {
  return <DepartmentLoadChartPanel />
}

function StatisticsChartCardFallback({ className }: { className: string }) {
  return <Skeleton className={`${className} w-full rounded-2xl`} />
}
