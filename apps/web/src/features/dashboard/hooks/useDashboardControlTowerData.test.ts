import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useDashboardControlTowerData } from './useDashboardControlTowerData'

const controlTowerQuery = vi.fn()

vi.mock('@/lib/trpc/client', () => ({
  getWebTrpcClient: () => ({
    dashboard: {
      controlTower: {
        query: controlTowerQuery,
      },
    },
  }),
}))

describe('useDashboardControlTowerData', () => {
  beforeEach(() => {
    controlTowerQuery.mockReset()
  })

  it('loads the ready control-tower contract from the tRPC source by default', async () => {
    controlTowerQuery.mockResolvedValue({
      metrics: [
        { label: 'Pending approvals', value: '24', note: 'Mock note' },
        { label: 'Claims at risk', value: '11', note: 'Mock note' },
        { label: 'Staffing gaps', value: '3', note: 'Mock note' },
        { label: 'Unread compliance items', value: '7', note: 'Mock note' },
      ],
      attentionItems: [
        {
          title: 'Approve 8 high-value claims before 4:00 PM',
          owner: 'Billing',
          due: 'Due today',
          status: 'Critical',
        },
      ],
      actionCards: [{ href: '/billing', label: 'Billing', description: 'Desc', meta: 'Meta' }],
      summaryCards: [{ label: 'Finance snapshot', value: 'INR 18.4L', note: 'Note' }],
      sharedShortcuts: [{ href: '/patients', label: 'Patients', description: 'Desc', meta: 'Meta' }],
      providerShortcuts: [{ href: '/provider', label: 'Provider Home', description: 'Desc', meta: 'Meta' }],
    })

    const { result } = renderHook(() => useDashboardControlTowerData())

    expect(result.current.state).toBe('loading')

    await waitFor(() => {
      expect(result.current.state).toBe('ready')
    })

    expect(controlTowerQuery).toHaveBeenCalledTimes(1)
    expect(result.current.metrics).toHaveLength(4)
    expect(result.current.attentionItems).toHaveLength(1)
    expect(result.current.actionCards).toHaveLength(1)
    expect(result.current.summaryCards).toHaveLength(1)
    expect(result.current.sharedShortcuts).toHaveLength(1)
    expect(result.current.providerShortcuts).toHaveLength(1)
  })

  it.each(['loading', 'empty', 'error'] as const)(
    'returns the %s preview state without calling the tRPC source',
    (previewState) => {
      const { result } = renderHook(() =>
        useDashboardControlTowerData({ previewState })
      )

      expect(result.current.state).toBe(previewState)
      expect(controlTowerQuery).not.toHaveBeenCalled()
      expect(result.current.actionCards).toHaveLength(6)
      expect(result.current.summaryCards).toHaveLength(3)
    }
  )

  it('returns an empty preview payload for metrics and attention items', () => {
    const { result } = renderHook(() =>
      useDashboardControlTowerData({ previewState: 'empty' })
    )

    expect(result.current.state).toBe('empty')
    expect(result.current.metrics).toHaveLength(0)
    expect(result.current.attentionItems).toHaveLength(0)
    expect(result.current.actionCards).toHaveLength(6)
    expect(result.current.summaryCards).toHaveLength(3)
  })
})
