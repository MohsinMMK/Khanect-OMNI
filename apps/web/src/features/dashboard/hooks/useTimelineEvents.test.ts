import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useTimelineEvents } from './useTimelineEvents'

describe('useTimelineEvents', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns loading state initially', () => {
    const date = new Date('2025-03-10')
    const { result } = renderHook(() => useTimelineEvents(date))
    
    expect(result.current.isLoading).toBe(true)
    expect(result.current.events).toEqual([])
  })

  it('returns events after loading', async () => {
    const date = new Date('2025-03-10')
    const { result } = renderHook(() => useTimelineEvents(date))
    
    // Fast-forward past the loading delay
    vi.advanceTimersByTime(400)
    
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    }, { timeout: 2000 })
    
    expect(result.current.events.length).toBeGreaterThan(0)
  })

  it('returns different events for different dates', async () => {
    const date1 = new Date('2025-03-10')
    const date2 = new Date('2025-03-11')
    
    const { result: result1 } = renderHook(() => useTimelineEvents(date1))
    const { result: result2 } = renderHook(() => useTimelineEvents(date2))
    
    vi.advanceTimersByTime(400)
    
    await waitFor(() => {
      expect(result1.current.isLoading).toBe(false)
      expect(result2.current.isLoading).toBe(false)
    }, { timeout: 2000 })
    
    // Events should be different
    expect(result1.current.events).not.toEqual(result2.current.events)
  })
})
