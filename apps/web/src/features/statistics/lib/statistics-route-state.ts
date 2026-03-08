const STATISTICS_TAB_KEYS = ['overview', 'operations', 'financial', 'clinical'] as const
const STATISTICS_DATE_RANGE_KEYS = ['7d', '30d', '90d', 'ytd', 'custom'] as const

const DEFAULT_STATISTICS_TAB: StatisticsTabKey = 'overview'
const DEFAULT_STATISTICS_DATE_RANGE: StatisticsDateRangeKey = '30d'
const DEFAULT_STATISTICS_DEPARTMENT = 'all'

export type StatisticsTabKey = (typeof STATISTICS_TAB_KEYS)[number]
export type StatisticsDateRangeKey = (typeof STATISTICS_DATE_RANGE_KEYS)[number]

export interface StatisticsRouteState {
  tab: StatisticsTabKey
  range: StatisticsDateRangeKey
  department: string
}

export type StatisticsRouteSearchParams =
  | URLSearchParams
  | Record<string, string | string[] | undefined>

export function parseStatisticsRouteState(
  searchParams: StatisticsRouteSearchParams,
): StatisticsRouteState {
  const tab = parseStatisticsTab(readSingleSearchParam(searchParams, 'tab'))
  const range = parseStatisticsDateRange(readSingleSearchParam(searchParams, 'range'))
  const department = parseDepartment(readSingleSearchParam(searchParams, 'department'))

  return {
    tab,
    range,
    department,
  }
}

function readSingleSearchParam(
  searchParams: StatisticsRouteSearchParams,
  key: string,
): string | undefined {
  if (searchParams instanceof URLSearchParams) {
    return searchParams.get(key) ?? undefined
  }

  const value = searchParams[key]

  if (Array.isArray(value)) {
    return value.find((entry) => typeof entry === 'string')
  }

  return value
}

function parseStatisticsTab(value: string | undefined): StatisticsTabKey {
  return isStatisticsTabKey(value) ? value : DEFAULT_STATISTICS_TAB
}

function parseStatisticsDateRange(value: string | undefined): StatisticsDateRangeKey {
  return isStatisticsDateRangeKey(value) ? value : DEFAULT_STATISTICS_DATE_RANGE
}

function parseDepartment(value: string | undefined): string {
  const normalizedDepartment = value?.trim()

  return normalizedDepartment ? normalizedDepartment : DEFAULT_STATISTICS_DEPARTMENT
}

function isStatisticsTabKey(value: string | undefined): value is StatisticsTabKey {
  return typeof value === 'string' && STATISTICS_TAB_KEYS.includes(value as StatisticsTabKey)
}

function isStatisticsDateRangeKey(
  value: string | undefined,
): value is StatisticsDateRangeKey {
  return (
    typeof value === 'string'
    && STATISTICS_DATE_RANGE_KEYS.includes(value as StatisticsDateRangeKey)
  )
}
