'use client'

import { useMemo } from 'react'
import type { ScheduleEvent } from './scheduleTypes'
import { TIMELINE_TIME_COLUMN_WIDTH } from './scheduleTypes'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight, SlidersHorizontal, User, Video, MapPin } from '@/components/icons/phosphor'
import { Button } from '@/components/ui/button'

interface WeekTimelineViewProps {
  weekDays: Date[]
  events: ScheduleEvent[]
  selectedEventId?: string | null
  onSelectEvent?: (event: ScheduleEvent) => void
  onOpenEventActions?: (event: ScheduleEvent) => void
  onJoinEvent?: (event: ScheduleEvent) => void
  onViewChange?: (view: 'today' | 'week' | 'month') => void
  onPrev?: () => void
  onNext?: () => void
}

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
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

export function WeekTimelineView(props: WeekTimelineViewProps) {
  const {
    weekDays,
    events,
    selectedEventId,
    onSelectEvent,
    onViewChange,
    onPrev,
    onNext,
  } = props
  const slotHeight = 72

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
    const totalDayMinutes = dayEndMinutes - dayStartMinutes
    
    const top = ((startMinutes - dayStartMinutes) / totalDayMinutes) * (TIME_SLOTS.length * slotHeight)
    const height = Math.max(40, ((endMinutes - startMinutes) / totalDayMinutes) * (TIME_SLOTS.length * slotHeight))
    
    return { top, height }
  }

  // Get event color based on type/status
  const getEventColor = (event: ScheduleEvent) => {
    if (event.status === 'completed') return 'bg-success/10 text-success border-success/20'
    if (event.status === 'cancelled') return 'bg-destructive/10 text-destructive border-destructive/20'
    if (event.joinable) return 'bg-info/10 text-info border-info/20'
    return 'bg-primary/10 text-primary border-primary/20'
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
    <div className="flex h-[calc(100vh-180px)] flex-col pt-2">
      {/* Header with Date Navigation */}
      <div className="flex items-center justify-between pb-2">
        <div className="flex items-center gap-1 rounded-lg border bg-muted/30 p-0.5">
          <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-background" onClick={onPrev}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="px-2 text-sm font-semibold">Week {weekNumber}</span>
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
      <div className="flex-1 pb-2" style={{ height: 'calc(100% - 40px)', minHeight: 0 }}>
        <div className="flex flex-col min-w-full rounded-xl border bg-card h-full">
          {/* Header Row: W2 | MON 8 | TUE 9 | ... */}
          <div className="flex border-b sticky top-0 z-10 bg-card">
            {/* Week label gutter */}
            <div className="w-24 shrink-0 border-r bg-card flex items-center justify-center py-3">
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

          {/* Time Grid with Events - Scrollable */}
          <div className="relative flex overflow-y-auto flex-1 bg-card">
            {/* Time labels */}
            <div className="w-24 shrink-0 border-r bg-card overflow-hidden" style={{ height: totalHeight }}>
              {TIME_SLOTS.map((slot) => (
                <div
                  key={slot}
                  className="relative flex items-center justify-center"
                  style={{ height: slotHeight }}
                >
                  <span className="px-2 py-1 text-xs font-medium text-muted-foreground bg-muted rounded-md">{slot}</span>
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
                    "relative flex-1 border-r last:border-r-0 bg-card overflow-hidden",
                    isToday(date) && "bg-primary/[0.02]"
                  )}
                  style={{ height: totalHeight }}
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
  
  // Check if today is in this week
  const isTodayInWeek = weekDays.some(day => 
    day.getDate() === now.getDate() && 
    day.getMonth() === now.getMonth() &&
    day.getFullYear() === now.getFullYear()
  )
  
  // Only show if current day is in this week
  if (!isTodayInWeek) return null
  
  // Calculate current time position
  // Each slot is 30 minutes = 72px
  // So each minute = 72/30 = 2.4px
  const hours = now.getHours()
  const minutes = now.getMinutes()
  const currentMinutes = hours * 60 + minutes
  const slotIndex = Math.floor(currentMinutes / 30)  // Which 30-min slot
  const minutesIntoSlot = currentMinutes % 30  // Minutes within the slot
  const top = (slotIndex * slotHeight) + (minutesIntoSlot * (slotHeight / 30))
  
  // Debug label
  const timeLabel = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
  
  return (
    <div
      className="absolute z-20 flex items-center pointer-events-none"
      style={{ 
        top: `${top}px`,
        left: TIMELINE_TIME_COLUMN_WIDTH,
        right: '0'
      }}
    >
      <div className="h-2 w-2 rounded-full bg-primary -ml-1" />
      <div className="h-px flex-1 bg-primary" />
      <span className="ml-2 rounded bg-primary/10 px-1 text-[10px] font-medium text-primary">{timeLabel}</span>
    </div>
  )
}



