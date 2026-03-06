'use client'

import { useMemo, useRef, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, SlidersHorizontal, User, Video, MapPin } from '@/components/icons/phosphor'
import type { ScheduleEvent } from './scheduleTypes'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface MonthTimelineViewProps {
  referenceDate: Date
  events: ScheduleEvent[]
  selectedEventId?: string | null
  onSelectEvent?: (event: ScheduleEvent) => void
  onOpenEventActions?: (event: ScheduleEvent) => void
  onJoinEvent?: (event: ScheduleEvent) => void
  onDateSelect?: (date: Date) => void
  onViewChange?: (view: 'today' | 'week' | 'month') => void
  onPrev?: () => void
  onNext?: () => void
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const TIME_SLOTS = ['00:00', '00:30', '01:00', '01:30', '02:00', '02:30', '03:00', '03:30', '04:00', '04:30', '05:00', '05:30', '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30']

// Parse time string (e.g., "07:30") to minutes from midnight
const parseTimeToMinutes = (timeStr: string): number => {
  if (!timeStr) return 0
  const [hours, minutes] = timeStr.split(':').map(Number)
  return hours * 60 + (minutes || 0)
}

// Get minutes from start of day
const getMinutesFromStart = (date: Date): number => {
  return date.getHours() * 60 + date.getMinutes()
}

// Get ISO week number
const getISOWeekNumber = (date: Date): number => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
}

export function MonthTimelineView({
  referenceDate,
  events,
  selectedEventId,
  onSelectEvent,
  onOpenEventActions,
  onJoinEvent,
  onDateSelect,
  onViewChange,
  onPrev,
  onNext,
}: MonthTimelineViewProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const slotHeight = 72

  // Ensure referenceDate is valid
  const safeDate = referenceDate instanceof Date && !isNaN(referenceDate.getTime()) 
    ? referenceDate 
    : new Date()

  // Generate weeks by ISO week number
  const weeks = useMemo(() => {
    const year = safeDate.getFullYear()
    const month = safeDate.getMonth()
    
    // First day of the month
    const firstDayOfMonth = new Date(year, month, 1)
    // Last day of the month
    const lastDayOfMonth = new Date(year, month + 1, 0)
    
    // Get ISO week numbers for first and last day
    const firstWeekNum = getISOWeekNumber(firstDayOfMonth)
    const lastWeekNum = getISOWeekNumber(lastDayOfMonth)
    
    // Generate all days in the month grouped by ISO week
    const weeksData: Date[][] = []
    
    // Handle year boundary (e.g., Dec 2025 and Jan 2026 might share week 1)
    const startWeek = firstWeekNum
    const endWeek = lastWeekNum >= firstWeekNum ? lastWeekNum : 52 + lastWeekNum
    
    for (let weekOffset = 0; weekOffset <= (endWeek - startWeek); weekOffset++) {
      const currentWeekNum = startWeek + weekOffset
      const weekDays: Date[] = []
      
      // Find all days in this month that belong to currentWeekNum
      const totalDays = lastDayOfMonth.getDate()
      for (let day = 1; day <= totalDays; day++) {
        const date = new Date(year, month, day)
        if (getISOWeekNumber(date) === currentWeekNum) {
          weekDays.push(date)
        }
      }
      
      if (weekDays.length > 0) {
        weeksData.push(weekDays)
      }
    }
    
    return weeksData
  }, [safeDate])

  // Get current week index (0-4) for highlighting
  const currentWeekIndex = useMemo(() => {
    const today = new Date()
    const todayWeekNum = getISOWeekNumber(today)
    return weeks.findIndex(week => 
      week.some(day => getISOWeekNumber(day) === todayWeekNum)
    )
  }, [weeks])

  // Group events by date
  const eventsByDate = useMemo(() => {
    const map = new Map<string, ScheduleEvent[]>()
    for (const event of events) {
      if (!event.startsAt) continue
      const dateKey = new Date(event.startsAt).toDateString()
      const list = map.get(dateKey) || []
      list.push(event)
      map.set(dateKey, list)
    }
    return map
  }, [events])

  // Get events for a specific date
  const getEventsForDate = (date: Date): ScheduleEvent[] => {
    return eventsByDate.get(date.toDateString()) || []
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    )
  }

  // Calculate event position
  const getEventStyle = (event: ScheduleEvent) => {
    const startMinutes = event.startsAt 
      ? getMinutesFromStart(new Date(event.startsAt))
      : parseTimeToMinutes(event.startTime)
    const endMinutes = event.endsAt
      ? getMinutesFromStart(new Date(event.endsAt))
      : parseTimeToMinutes(event.endTime)
    
    // Time range: 12 AM (0 min) to 11:59 PM (1439 min) = 1440 minutes
    const dayStartMinutes = 0
    const dayEndMinutes = 24 * 60
    const slotDuration = 30 // 30-minute slots
    const totalDayMinutes = dayEndMinutes - dayStartMinutes
    
    const top = ((startMinutes - dayStartMinutes) / totalDayMinutes) * (TIME_SLOTS.length * slotHeight)
    const height = Math.max(24, ((endMinutes - startMinutes) / totalDayMinutes) * (TIME_SLOTS.length * slotHeight))
    
    return { top, height }
  }

  // Get event color based on type/status
  const getEventColor = (event: ScheduleEvent) => {
    if (event.status === 'completed') return 'bg-green-100 text-green-700 border-green-200'
    if (event.status === 'cancelled') return 'bg-red-100 text-red-700 border-red-200'
    if (event.joinable) return 'bg-blue-100 text-blue-700 border-blue-200'
    return 'bg-purple-100 text-purple-700 border-purple-200'
  }

  // Get event icon
  const getEventIcon = (event: ScheduleEvent) => {
    if (event.joinable) return <Video className="h-3 w-3" />
    if (event.location) return <MapPin className="h-3 w-3" />
    return <User className="h-3 w-3" />
  }

  const totalHeight = TIME_SLOTS.length * slotHeight

  // Get day of week index (0=Mon, 6=Sun)
  const getDayIndex = (date: Date): number => {
    const day = date.getDay()
    return day === 0 ? 6 : day - 1
  }

  return (
    <div className="flex h-[calc(100vh-180px)] flex-col pt-2">
      {/* Header with Date Navigation */}
      <div className="app-layout-gap-x flex items-center justify-between pb-2">
        <div className="flex items-center gap-1 rounded-lg border bg-muted/30 p-0.5">
          <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-background" onClick={onPrev}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="px-2 text-sm font-semibold">{safeDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
          <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-background" onClick={onNext}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Day/Week/Month Tabs */}
          <div className="flex items-center rounded-lg border bg-muted/30 p-0.5">
            <button
              type="button"
              onClick={() => onViewChange?.('today')}
              className="rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Day
            </button>
            <button
              type="button"
              onClick={() => onViewChange?.('week')}
              className="rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Week
            </button>
            <button
              type="button"
              className="rounded-md bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-sm"
            >
              Month
            </button>
          </div>
          
          {/* Filter Button */}
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filter
          </Button>
        </div>
      </div>

      {/* Timeline Grid */}
      <div ref={gridRef} className="app-layout-gap-x flex-1 pb-2" style={{ height: 'calc(100% - 40px)', minHeight: 0 }}>
        <div className="flex flex-col min-w-full rounded-xl border bg-card h-full">
          {/* Week Headers */}
          <div className="flex border-b sticky top-0 z-10 bg-card">
            {/* Time gutter */}
            <div className="w-24 shrink-0 border-r bg-card" />
            {/* Week columns - width proportional to number of days */}
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="flex-1 border-r last:border-r-0" style={{ flex: week.length }}>
                <div className="flex items-center justify-center py-2">
                  <span className={cn(
                    "text-xs font-medium px-2 py-0.5 rounded",
                    weekIndex === currentWeekIndex 
                      ? "bg-white text-gray-900" 
                      : "text-white"
                  )}>
                    W{getISOWeekNumber(week[0])}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Day Headers (Mon Tue Wed...) */}
          <div className="flex border-b bg-card sticky top-[33px] z-10">
            {/* Time gutter */}
            <div className="w-24 shrink-0 border-r" />
            {/* Week columns with day letters */}
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="flex flex-1 border-r last:border-r-0" style={{ flex: week.length }}>
                {week.map((date, dayIndex) => (
                  <div 
                    key={dayIndex} 
                    className={cn(
                      "flex-1 py-1 text-center text-xs font-medium border-r last:border-r-0",
                      isToday(date) ? "bg-primary/10 text-primary" : "text-muted-foreground"
                    )}
                  >
                    {WEEKDAYS[getDayIndex(date)]}
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Date Numbers */}
          <div className="flex border-b sticky top-[61px] z-10 bg-card">
            {/* Time gutter */}
            <div className="w-24 shrink-0 border-r" />
            {/* Week columns with dates */}
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="flex flex-1 border-r last:border-r-0" style={{ flex: week.length }}>
                {week.map((date, dayIndex) => (
                  <div 
                    key={dayIndex} 
                    className={cn(
                      "flex-1 py-1 text-center text-sm border-r last:border-r-0",
                      isToday(date) 
                        ? "bg-primary text-primary-foreground font-semibold rounded-md" 
                        : "text-foreground"
                    )}
                  >
                    {date.getDate()}
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Time Grid with Events - Scrollable */}
          <div className="relative flex overflow-y-auto flex-1 bg-card">
            {/* Time labels */}
            <div className="w-24 shrink-0 border-r bg-card overflow-hidden" style={{ height: totalHeight }}>
              {TIME_SLOTS.map((slot, i) => (
                <div
                  key={slot}
                  className="flex items-center justify-center text-xs text-muted-foreground"
                  style={{ height: slotHeight }}
                >
                  <span className="px-2 py-1 bg-muted rounded-md">{slot}</span>
                </div>
              ))}
            </div>

            {/* Week columns with events */}
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="relative flex flex-1 border-r last:border-r-0" style={{ flex: week.length, height: totalHeight }}>
                {/* Day columns */}
                {week.map((date, dayIndex) => {
                  const dayEvents = getEventsForDate(date)
                  return (
                    <div key={dayIndex} className="relative flex-1 border-r last:border-r-0 bg-card overflow-hidden">
                      {/* Hour grid lines */}
                      {TIME_SLOTS.map((_, i) => (
                        <div
                          key={i}
                          className="absolute left-0 right-0 border-t border-dashed border-muted-foreground/10"
                          style={{ top: i * slotHeight }}
                        />
                      ))}

                      {/* Events */}
                      {dayEvents.map((event) => {
                        const { top, height } = getEventStyle(event)
                        return (
                          <button
                            key={event.id}
                            type="button"
                            onClick={() => onSelectEvent?.(event)}
                            className={cn(
                              "absolute left-0.5 right-0.5 rounded-md border px-1 py-0.5 text-left transition-all hover:ring-2 hover:ring-ring/50",
                              getEventColor(event),
                              selectedEventId === event.id && "ring-2 ring-ring"
                            )}
                            style={{ 
                              top: `${top}px`, 
                              height: `${Math.max(24, height)}px`,
                              zIndex: 10
                            }}
                            title={`${event.title} (${event.startTime} - ${event.endTime})`}
                          >
                            <div className="flex items-center gap-0.5">
                              {getEventIcon(event)}
                              <span className="truncate text-[9px] font-medium">
                                {event.title}
                              </span>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
            ))}

            {/* Current time indicator */}
            <CurrentTimeIndicator 
              slotHeight={slotHeight} 
              weeks={weeks} 
              currentWeekIndex={currentWeekIndex}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// Current time indicator component
function CurrentTimeIndicator({ 
  slotHeight, 
  weeks, 
  currentWeekIndex 
}: { 
  slotHeight: number
  weeks: Date[][]
  currentWeekIndex: number 
}) {
  const [now, setNow] = useState(new Date())
  
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(interval)
  }, [])
  
  // Only show if current week is visible
  if (currentWeekIndex === -1) return null
  
  const hours = now.getHours()
  const minutes = now.getMinutes()
  const currentMinutes = hours * 60 + minutes
  const totalDayMinutes = 24 * 60
  const totalGridHeight = TIME_SLOTS.length * slotHeight
  const top = (currentMinutes / totalDayMinutes) * totalGridHeight
  const timeLabel = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
  
  return (
    <div
      className="absolute z-20 flex items-center pointer-events-none"
      style={{ 
        top: `${top}px`,
        left: '96px',
        right: '0'
      }}
    >
      <div className="h-2 w-2 rounded-full bg-red-500 -ml-1" />
      <div className="h-px flex-1 bg-red-500" />
      <span className="ml-2 text-[10px] font-medium text-red-500 bg-red-100 px-1 rounded">{timeLabel}</span>
    </div>
  )
}
