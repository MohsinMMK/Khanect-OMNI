import { useState, useEffect } from 'react'
import { generateMockEvents, type TimelineEvent } from '../lib/timeline-events'
import { APP_CONFIG } from '@/config'

interface UseTimelineEventsReturn {
  events: TimelineEvent[]
  isLoading: boolean
}

export function useTimelineEvents(selectedDate: Date): UseTimelineEventsReturn {
  const [events, setEvents] = useState<TimelineEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true)

    // TODO: When useRealData is true, fetch from API
    // For now, always use mock data
    if (APP_CONFIG.features.timeline?.useRealData) {
      // Placeholder for real API integration
      // fetchAppointments(selectedDate).then(...)
      console.log('Feature flag timeline.useRealData is enabled but not implemented yet')
    }

    // Simulate API delay for smooth UX
    const timer = setTimeout(() => {
      const mockEvents = generateMockEvents(selectedDate)
      setEvents(mockEvents)
      setIsLoading(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [selectedDate])

  return { events, isLoading }
}
