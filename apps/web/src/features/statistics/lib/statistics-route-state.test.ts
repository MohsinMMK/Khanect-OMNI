import { describe, expect, it } from 'vitest'
import {
  parseStatisticsRouteState,
  type StatisticsDateRangeKey,
  type StatisticsTabKey,
} from './statistics-route-state'

describe('parseStatisticsRouteState', () => {
  it('falls back to safe defaults when params are missing', () => {
    expect(parseStatisticsRouteState({})).toEqual({
      tab: 'overview',
      range: '30d',
      department: 'all',
    })
  })

  it('falls back to overview when tab is invalid', () => {
    expect(parseStatisticsRouteState({ tab: 'invalid-tab' })).toMatchObject({
      tab: 'overview',
    })
  })

  it('falls back to 30d when range is invalid', () => {
    expect(parseStatisticsRouteState({ range: '999d' })).toMatchObject({
      range: '30d',
    })
  })

  it('falls back to all when department is empty', () => {
    expect(parseStatisticsRouteState({ department: '   ' })).toMatchObject({
      department: 'all',
    })
  })

  it('preserves valid values', () => {
    const tab: StatisticsTabKey = 'financial'
    const range: StatisticsDateRangeKey = '90d'

    expect(
      parseStatisticsRouteState({
        tab,
        range,
        department: 'icu',
      }),
    ).toEqual({
      tab,
      range,
      department: 'icu',
    })
  })

  it('supports URLSearchParams input', () => {
    const searchParams = new URLSearchParams({
      tab: 'clinical',
      range: 'ytd',
      department: 'surgery',
    })

    expect(parseStatisticsRouteState(searchParams)).toEqual({
      tab: 'clinical',
      range: 'ytd',
      department: 'surgery',
    })
  })
})
