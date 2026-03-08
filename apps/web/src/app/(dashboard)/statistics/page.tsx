import { StatisticsActiveTab } from '@/features/statistics/components/StatisticsActiveTab'
import { StatisticsControls } from '@/features/statistics/components/StatisticsControls'
import { parseStatisticsRouteState } from '@/features/statistics/lib/statistics-route-state'

type StatisticsPageSearchParams = Record<string, string | string[] | undefined>

interface StatisticsPageProps {
  searchParams?: Promise<StatisticsPageSearchParams> | StatisticsPageSearchParams
}

export default async function StatisticsPage({ searchParams }: StatisticsPageProps) {
  const resolvedSearchParams = (await Promise.resolve(searchParams)) ?? {}
  const state = parseStatisticsRouteState(resolvedSearchParams)

  return (
    <div className="app-layout-gap-x space-y-6">
      <StatisticsControls state={state} />
      <StatisticsActiveTab
        activeTab={state.tab}
        dateRange={state.range}
        department={state.department}
      />
    </div>
  )
}
