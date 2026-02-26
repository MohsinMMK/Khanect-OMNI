'use client'

import { useMemo, useRef, useEffect, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, SlidersHorizontal, User, Video, MapPin } from 'lucide-react'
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
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const TIME_SLOTS = ['8 AM', '9 AM', '10 AM', '11 AM', 'Noon', '1 PM', '2 PM', '3 PM', '4 PM']

// Parse time string (e.g., "10:35 AM") to minutes from midnight
const parseTimeToMinutes = (timeStr: string): number => {
  if (!timeStr) return 0
  const [time, period] = timeStr.split(' ')
  const [hours, minutes] = time.split(':').map(Number)
  let totalMinutes = hours * 60 + (minutes || 0)
  if (period === 'PM' && hours !== 12) totalMinutes += 12 * 60
  if (period === 'AM' && hours === 12) totalMinutes = minutes || 0
  return totalMinutes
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
  onDateSelect,
  onViewChange,
}: MonthTimelineViewProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const slotHeight = 64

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
    
    // Time range: 8 AM (480 min) to 5 PM (1020 min) = 540 minutes
    const dayStartMinutes = 8 * 60
    const dayEndMinutes = 17 * 60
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
    <div className="flex h-full flex-col pt-4">
      {/* Header with Date Navigation */}
      <div className="flex items-center justify-between px-8 pb-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-foreground/80"
          >
            <span className="text-base font-semibold">{safeDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
            <ChevronDown className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="rounded-md bg-white px-2 py-1 text-xs font-medium text-gray-900">
              W{currentWeekIndex >= 0 && weeks[currentWeekIndex] ? 
                getISOWeekNumber(weeks[currentWeekIndex][0]) : 
                (weeks[0] ? getISOWeekNumber(weeks[0][0]) : 1)}
            </span>
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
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
      <div ref={gridRef} className="flex-1 overflow-auto px-8 pb-4">
        <div className="min-w-full rounded-xl border bg-card">
          {/* Week Headers */}
          <div className="flex border-b">
            {/* Time gutter */}
            <div className="w-16 shrink-0 border-r bg-muted/30" />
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
          <div className="flex border-b bg-muted/30">
            {/* Time gutter */}
            <div className="w-16 shrink-0 border-r" />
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
          <div className="flex border-b">
            {/* Time gutter */}
            <div className="w-16 shrink-0 border-r" />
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

          {/* Time Grid with Events */}
          <div className="relative flex" style={{ height: totalHeight }}>
            {/* Time labels */}
            <div className="w-16 shrink-0 border-r bg-muted/30">
              {TIME_SLOTS.map((slot, i) => (
                <div
                  key={slot}
                  className="flex items-start justify-center text-xs text-muted-foreground"
                  style={{ height: slotHeight }}
                >
                  <span className="-mt-2 bg-card px-1">{slot}</span>
                </div>
              ))}
            </div>

            {/* Week columns with events */}
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="relative flex flex-1 border-r last:border-r-0" style={{ flex: week.length }}>
                {/* Day columns */}
                {week.map((date, dayIndex) => {
                  const dayEvents = getEventsForDate(date)
                  return (
                    <div key={dayIndex} className="relative flex-1 border-r last:border-r-0">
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
  
  const dayStartMinutes = 8 * 60
  const dayEndMinutes = 17 * 60
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  
  // Only show if within business hours
  if (currentMinutes < dayStartMinutes || currentMinutes > dayEndMinutes) return null
  
  const totalDayMinutes = dayEndMinutes - dayStartMinutes
  const top = ((currentMinutes - dayStartMinutes) / totalDayMinutes) * (TIME_SLOTS.length * slotHeight)
  
  // Find which day column in the current week
  const today = new Date()
  const currentDayIndex = weeks[currentWeekIndex]?.findIndex(day => 
    day.getDate() === today.getDate() && 
    day.getMonth() === today.getMonth()
  ) ?? -1
  
  if (currentDayIndex === -1) return null
  
  // Calculate total flex units and position
  const totalDays = weeks.reduce((sum, w) => sum + w.length, 0)
  const daysBeforeCurrentWeek = weeks.slice(0, currentWeekIndex).reduce((sum, w) => sum + w.length, 0)
  const dayPosition = daysBeforeCurrentWeek + currentDayIndex
  
  // Calculate as percentage: 64px gutter + percentage of remaining width
  const leftPercent = (dayPosition / totalDays) * 100
  const dayWidthPercent = (1 / totalDays) * 100
  
  return (
    <div
      className="absolute z-20 flex items-center pointer-events-none"
      style={{ 
        top: `${top}px`,
        left: `calc(64px + ${leftPercent}%)`,
        width: `${dayWidthPercent}%`
      }}
    >
      <div className="h-2 w-2 rounded-full bg-red-500 -ml-1" />
      <div className="h-px flex-1 bg-red-500" />
    </div>
  )
}
