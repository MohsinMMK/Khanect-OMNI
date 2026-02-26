'use client'

import { useMemo } from 'react'
import type { ScheduleEvent } from './scheduleTypes'
import { cn } from '@/lib/utils'
import { ChevronDown, ChevronLeft, ChevronRight, SlidersHorizontal, User, Video, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface WeekTimelineViewProps {
  weekDays: Date[]
  events: ScheduleEvent[]
  selectedEventId?: string | null
  onSelectEvent?: (event: ScheduleEvent) => void
  onOpenEventActions?: (event: ScheduleEvent) => void
  onJoinEvent?: (event: ScheduleEvent) => void
  onViewChange?: (view: 'today' | 'week' | 'month') => void
}

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
const TIME_SLOTS = ['8 AM', '9 AM', '10 AM', '11 AM', 'Noon', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM']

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

export function WeekTimelineView({
  weekDays,
  events,
  selectedEventId,
  onSelectEvent,
  onOpenEventActions,
  onViewChange,
}: WeekTimelineViewProps) {
  const slotHeight = 80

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
    
    // Time range: 8 AM (480 min) to 6 PM (1080 min) = 600 minutes
    const dayStartMinutes = 8 * 60
    const dayEndMinutes = 18 * 60
    const totalDayMinutes = dayEndMinutes - dayStartMinutes
    
    const top = ((startMinutes - dayStartMinutes) / totalDayMinutes) * (TIME_SLOTS.length * slotHeight)
    const height = Math.max(40, ((endMinutes - startMinutes) / totalDayMinutes) * (TIME_SLOTS.length * slotHeight))
    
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

  // Get ISO week number
  const getISOWeekNumber = (date: Date): number => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    const dayNum = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - dayNum)
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
  }
  const weekNumber = weekDays[0] ? getISOWeekNumber(weekDays[0]) : 1

  const totalHeight = TIME_SLOTS.length * slotHeight

  return (
    <div className="flex h-full flex-col pt-4">
      {/* Header with Date Navigation */}
      <div className="flex items-center justify-between px-8 pb-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-foreground/80"
          >
            <span className="text-base font-semibold">
              {weekDays[0]?.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) || ''}
            </span>
            <ChevronDown className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="rounded-md bg-white px-2 py-1 text-xs font-medium text-gray-900">
              W{weekNumber}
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
              className="rounded-md bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-sm"
            >
              Week
            </button>
            <button
              type="button"
              onClick={() => onViewChange?.('month')}
              className="rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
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
      <div className="flex-1 overflow-auto px-8 pb-4">
        <div className="min-w-[800px] rounded-xl border bg-card">
          {/* Header Row: W2 | MON 8 | TUE 9 | ... */}
          <div className="flex border-b">
            {/* Week label gutter */}
            <div className="w-16 shrink-0 border-r bg-muted/30 flex items-center justify-center py-3">
              <span className="text-xs font-semibold text-primary">W{weekNumber % 100}</span>
            </div>
            {/* Day columns with day name and date */}
            {weekDays.map((date, dayIndex) => (
              <div 
                key={dayIndex} 
                className={cn(
                  "flex-1 border-r last:border-r-0 py-3 px-2",
                  isToday(date) && "bg-primary/5"
                )}
              >
                <div className="flex items-center justify-center gap-2">
                  <span className={cn(
                    "text-[11px] font-medium tracking-wider",
                    isToday(date) ? "text-primary" : "text-muted-foreground"
                  )}>
                    {WEEKDAYS[dayIndex]}
                  </span>
                  <span className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-md text-xs font-semibold",
                    isToday(date) 
                      ? "bg-primary text-primary-foreground" 
                      : "text-foreground"
                  )}>
                    {date.getDate()}
                  </span>
                </div>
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
                  className="relative flex items-start justify-end pr-3"
                  style={{ height: slotHeight }}
                >
                  <span className="-mt-2 text-xs font-medium text-muted-foreground">{slot}</span>
                </div>
              ))}
            </div>

            {/* Day columns with events */}
            {weekDays.map((date, dayIndex) => {
              const dayEvents = getEventsForDate(date)
              return (
                <div 
                  key={dayIndex} 
                  className={cn(
                    "relative flex-1 border-r last:border-r-0",
                    isToday(date) && "bg-primary/[0.02]"
                  )}
                >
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
                          "absolute left-1 right-1 rounded-lg border p-2 text-left transition-all hover:shadow-md",
                          getEventColor(event),
                          selectedEventId === event.id && "ring-2 ring-ring shadow-md"
                        )}
                        style={{ 
                          top: `${top}px`, 
                          height: `${Math.max(50, height)}px`,
                          zIndex: 10
                        }}
                      >
                        <div className="flex flex-col h-full gap-0.5">
                          <span className="text-[10px] font-medium text-muted-foreground/80">
                            {event.startTime}
                          </span>
                          <span className="truncate text-xs font-semibold leading-tight">
                            {event.title}
                          </span>
                          {height > 60 && (
                            <div className="mt-auto flex items-center gap-1 text-[10px] text-muted-foreground/70">
                              {getEventIcon(event)}
                              <span className="truncate">
                                {event.location || (event.joinable ? 'Video Call' : 'Appointment')}
                              </span>
                            </div>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              )
            })}

            {/* Current time indicator */}
            <CurrentTimeIndicator 
              slotHeight={slotHeight} 
              weekDays={weekDays}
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
  weekDays,
}: { 
  slotHeight: number
  weekDays: Date[]
}) {
  const now = new Date()
  
  // Find which day column
  const currentDayIndex = weekDays.findIndex(day => 
    day.getDate() === now.getDate() && 
    day.getMonth() === now.getMonth() &&
    day.getFullYear() === now.getFullYear()
  )
  
  // Only show if current day is in this week
  if (currentDayIndex === -1) return null
  
  const dayStartMinutes = 8 * 60
  const dayEndMinutes = 18 * 60
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  
  // Only show if within business hours
  if (currentMinutes < dayStartMinutes || currentMinutes > dayEndMinutes) return null
  
  const totalDayMinutes = dayEndMinutes - dayStartMinutes
  const top = ((currentMinutes - dayStartMinutes) / totalDayMinutes) * (TIME_SLOTS.length * slotHeight)
  
  const dayWidth = 100 / 7
  const left = 64 + (currentDayIndex * dayWidth) // 64px for time gutter
  
  return (
    <div
      className="absolute z-20 flex items-center pointer-events-none"
      style={{ 
        top: `${top}px`,
        left: `calc(${left}% + 64px)`,
        right: `${(6 - currentDayIndex) * dayWidth}%`
      }}
    >
      <div className="h-2 w-2 rounded-full bg-red-500 -ml-1" />
      <div className="h-px flex-1 bg-red-500" />
    </div>
  )
}
