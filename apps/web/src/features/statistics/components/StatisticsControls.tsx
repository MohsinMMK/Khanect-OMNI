'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { StatisticsHeader } from './StatisticsHeader'
import { StatisticsTabs } from './StatisticsTabs'
import type {
  StatisticsDateRangeKey,
  StatisticsRouteState,
  StatisticsTabKey,
} from '../lib/statistics-route-state'

type SearchParamsLike = Pick<URLSearchParams, 'toString'>

interface BuildStatisticsNavigationTargetOptions {
  pathname: string
  state: StatisticsRouteState
  patch: Partial<StatisticsRouteState>
  searchParams?: SearchParamsLike
}

interface StatisticsControlsProps {
  state: StatisticsRouteState
}

export function StatisticsControls({ state }: StatisticsControlsProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const handleTabChange = (tab: StatisticsTabKey) => {
    router.push(
      buildStatisticsNavigationTarget({
        pathname,
        state,
        patch: { tab },
        searchParams,
      }),
    )
  }

  const handleDateRangeChange = (range: StatisticsDateRangeKey) => {
    router.push(
      buildStatisticsNavigationTarget({
        pathname,
        state,
        patch: { range },
        searchParams,
      }),
    )
  }

  const handleDepartmentChange = (department: string) => {
    router.push(
      buildStatisticsNavigationTarget({
        pathname,
        state,
        patch: { department: department.trim() || 'all' },
        searchParams,
      }),
    )
  }

  return (
    <>
      <StatisticsHeader
        dateRange={state.range}
        onDateRangeChange={handleDateRangeChange}
        department={state.department}
        onDepartmentChange={handleDepartmentChange}
      />
      <StatisticsTabs activeTab={state.tab} onTabChange={handleTabChange} />
    </>
  )
}

export function buildStatisticsNavigationTarget({
  pathname,
  state,
  patch,
  searchParams,
}: BuildStatisticsNavigationTargetOptions): string {
  const nextState: StatisticsRouteState = {
    ...state,
    ...patch,
  }
  const nextSearchParams = new URLSearchParams(searchParams?.toString() ?? '')

  nextSearchParams.set('tab', nextState.tab)
  nextSearchParams.set('range', nextState.range)
  nextSearchParams.set('department', nextState.department)

  return `${pathname}?${nextSearchParams.toString()}`
}
