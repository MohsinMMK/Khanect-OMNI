import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import {
  StatisticsControls,
  buildStatisticsNavigationTarget,
} from './StatisticsControls'
import type { StatisticsRouteState } from '../lib/statistics-route-state'

const pushMock = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
    replace: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => '/statistics',
  useSearchParams: () => new URLSearchParams('source=dashboard'),
}))

describe('buildStatisticsNavigationTarget', () => {
  const state: StatisticsRouteState = {
    tab: 'overview',
    range: '30d',
    department: 'all',
  }

  it('builds the next URL for a tab change', () => {
    expect(
      buildStatisticsNavigationTarget({
        pathname: '/statistics',
        state,
        patch: { tab: 'financial' },
        searchParams: new URLSearchParams('source=dashboard'),
      }),
    ).toBe('/statistics?source=dashboard&tab=financial&range=30d&department=all')
  })

  it('builds the next URL for a date range change', () => {
    expect(
      buildStatisticsNavigationTarget({
        pathname: '/statistics',
        state,
        patch: { range: '90d' },
      }),
    ).toBe('/statistics?tab=overview&range=90d&department=all')
  })

  it('builds the next URL for a department change', () => {
    expect(
      buildStatisticsNavigationTarget({
        pathname: '/statistics',
        state,
        patch: { department: 'icu' },
      }),
    ).toBe('/statistics?tab=overview&range=30d&department=icu')
  })
})

describe('StatisticsControls', () => {
  it('pushes the next URL when a tab is selected', () => {
    render(
      <StatisticsControls
        state={{
          tab: 'overview',
          range: '30d',
          department: 'all',
        }}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Financial' }))

    expect(pushMock).toHaveBeenCalledWith(
      '/statistics?source=dashboard&tab=financial&range=30d&department=all',
    )
  })
})
