import { describe, expect, it } from 'vitest'
import { resolveStatisticsActiveTabKey } from './StatisticsActiveTab'

describe('resolveStatisticsActiveTabKey', () => {
  it('keeps a supported tab key unchanged', () => {
    expect(resolveStatisticsActiveTabKey('financial')).toBe('financial')
  })

  it('falls back to overview for an invalid tab key', () => {
    expect(resolveStatisticsActiveTabKey('not-a-tab')).toBe('overview')
  })

  it('falls back to overview when no tab key is provided', () => {
    expect(resolveStatisticsActiveTabKey(undefined)).toBe('overview')
  })
})
