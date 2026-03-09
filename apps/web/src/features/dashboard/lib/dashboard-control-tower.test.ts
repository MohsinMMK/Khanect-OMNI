import { describe, expect, it } from 'vitest'
import { getDashboardControlTowerData } from './dashboard-control-tower'

describe('getDashboardControlTowerData', () => {
  it('returns the typed control-tower payload from the server boundary', async () => {
    const result = await getDashboardControlTowerData()

    expect(result.metrics).toHaveLength(4)
    expect(result.attentionItems).toHaveLength(4)
    expect(result.actionCards).toHaveLength(6)
    expect(result.summaryCards).toHaveLength(3)
    expect(result.sharedShortcuts).toHaveLength(6)
    expect(result.providerShortcuts).toHaveLength(4)
  })
})
