'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useTenant } from '@/features/auth/context/TenantContext'
import { ScheduleHeader } from '@/features/schedule/components/ScheduleHeader'
import { WeekGrid } from '@/features/schedule/components/WeekGrid'
import type { ScheduleEvent } from '@/features/schedule/components/scheduleTypes'
import { fetchWeekScheduleEvents } from '@/features/schedule/lib/scheduleData'

const getWeekStart = (baseDate: Date = new Date()) => {
  const day = baseDate.getDay()
  const diff = day === 0 ? -6 : 1 - day
  const monday = new Date(baseDate)
  monday.setDate(baseDate.getDate() + diff)
  monday.setHours(0, 0, 0, 0)
  return monday
}

export function SchedulePageContent() {
  const { isLoading: isTenantLoading, tenant, profile } = useTenant()
  const [view, setView] = useState<'today' | 'week' | 'month'>('week')
  const [weekStart, setWeekStart] = useState<Date>(() => getWeekStart())
  const [events, setEvents] = useState<ScheduleEvent[]>([])
  const [isEventsLoading, setIsEventsLoading] = useState(true)
  const [eventsWarning, setEventsWarning] = useState<string | null>(null)

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(weekStart)
      date.setDate(weekStart.getDate() + i)
      return date
    })
  }, [weekStart])

  const goToPrevWeek = () => {
    setWeekStart((prev) => {
      const next = new Date(prev)
      next.setDate(prev.getDate() - 7)
      return next
    })
  }

  const goToNextWeek = () => {
    setWeekStart((prev) => {
      const next = new Date(prev)
      next.setDate(prev.getDate() + 7)
      return next
    })
  }

  const goToToday = () => {
    setWeekStart(getWeekStart())
    setView('week')
  }

  useEffect(() => {
    if (isTenantLoading) return

    let isMounted = true

    const loadEvents = async () => {
      if (!tenant?.id || !profile?.id) {
        if (!isMounted) return
        setEvents([])
        setEventsWarning('Unable to load schedule data for this account.')
        setIsEventsLoading(false)
        return
      }

      try {
        setIsEventsLoading(true)
        setEventsWarning(null)
        const result = await fetchWeekScheduleEvents({
          tenantId: tenant.id,
          profileId: profile.id,
          role: profile.role,
          weekStart,
        })

        if (!isMounted) return

        setEvents(result.events)
        setEventsWarning(result.warning)
      } catch (error) {
        if (!isMounted) return
        const message =
          error instanceof Error && error.message
            ? error.message
            : 'Failed to load schedule data.'
        setEvents([])
        setEventsWarning(message)
      } finally {
        if (!isMounted) return
        setIsEventsLoading(false)
      }
    }

    void loadEvents()

    return () => {
      isMounted = false
    }
  }, [isTenantLoading, tenant?.id, profile?.id, profile?.role, weekStart])

  if (isTenantLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <div className="bg-cream px-8 pt-4 pb-3 border-b border-muted-foreground/10">
        <ScheduleHeader
          weekStart={weekStart}
          weekDays={weekDays}
          view={view}
          onViewChange={setView}
          onPrevWeek={goToPrevWeek}
          onNextWeek={goToNextWeek}
          onToday={goToToday}
        />
      </div>
      {eventsWarning ? (
        <div className="mx-8 mt-4 rounded-lg border border-muted-foreground/20 bg-card px-3 py-2 text-xs text-muted-foreground">
          {eventsWarning}
        </div>
      ) : null}
      <div className="flex-1">
        {isEventsLoading && events.length === 0 ? (
          <div className="flex items-center justify-center min-h-[50vh]">
            <div className="text-muted-foreground">Loading schedule...</div>
          </div>
        ) : null}
        <motion.div
          key={view}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="h-full"
        >
          {isEventsLoading && events.length === 0 ? null : !isEventsLoading && events.length === 0 ? (
            <div className="flex items-center justify-center min-h-[50vh] px-8">
              <p className="text-sm text-muted-foreground">No scheduled items found for this week.</p>
            </div>
          ) : (
            <WeekGrid weekDays={weekDays} events={events} />
          )}
        </motion.div>
      </div>
    </div>
  )
}
