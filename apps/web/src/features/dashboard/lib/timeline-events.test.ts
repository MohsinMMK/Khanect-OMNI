import { describe, it, expect } from 'vitest'
import { generateMockEvents, getDateHash } from './timeline-events'

describe('getDateHash', () => {
  it('returns consistent hash for same date', () => {
    const date1 = new Date('2025-03-10')
    const date2 = new Date('2025-03-10')
    expect(getDateHash(date1)).toBe(getDateHash(date2))
  })

  it('returns different hash for different dates', () => {
    const date1 = new Date('2025-03-10')
    const date2 = new Date('2025-03-11')
    expect(getDateHash(date1)).not.toBe(getDateHash(date2))
  })
})

describe('generateMockEvents', () => {
  it('returns events for a given date', () => {
    const date = new Date('2025-03-10')
    const events = generateMockEvents(date)
    
    expect(events.length).toBeGreaterThan(0)
    expect(events.length).toBeLessThanOrEqual(12)
    
    // Check event structure
    events.forEach(event => {
      expect(event.id).toBeDefined()
      expect(event.title).toBeDefined()
      expect(event.time).toMatch(/^\d{2}:\d{2}$/)
      expect(event.endTime).toMatch(/^\d{2}:\d{2}$/)
      expect(event.location).toBeDefined()
      expect(event.icon).toBeDefined()
      expect(event.status).toBeDefined()
      expect(event.type).toBeDefined()
    })
  })

  it('returns consistent events for same date', () => {
    const date = new Date('2025-03-10')
    const events1 = generateMockEvents(date)
    const events2 = generateMockEvents(date)
    
    expect(events1).toEqual(events2)
  })

  it('returns different events for different dates', () => {
    const date1 = new Date('2025-03-10')
    const date2 = new Date('2025-03-11')
    const events1 = generateMockEvents(date1)
    const events2 = generateMockEvents(date2)
    
    // Should have different number of events or different titles
    const different = events1.length !== events2.length || 
      events1[0]?.title !== events2[0]?.title
    expect(different).toBe(true)
  })

  it('sorts events by time', () => {
    const date = new Date('2025-03-10')
    const events = generateMockEvents(date)
    
    for (let i = 1; i < events.length; i++) {
      expect(events[i].time >= events[i - 1].time).toBe(true)
    }
  })

  it('does not have overlapping events', () => {
    const date = new Date('2025-03-10')
    const events = generateMockEvents(date)
    
    // Convert events to minute ranges
    const ranges = events.map(e => {
      const [startH, startM] = e.time.split(':').map(Number)
      const [endH, endM] = e.endTime.split(':').map(Number)
      return {
        start: startH * 60 + startM,
        end: endH * 60 + endM
      }
    })
    
    // Check no overlaps
    for (let i = 0; i < ranges.length; i++) {
      for (let j = i + 1; j < ranges.length; j++) {
        const noOverlap = ranges[i].end <= ranges[j].start || ranges[j].end <= ranges[i].start
        expect(noOverlap).toBe(true)
      }
    }
  })
})
