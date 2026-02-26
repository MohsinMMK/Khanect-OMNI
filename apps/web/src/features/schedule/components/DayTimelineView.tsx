'use client'

import { useMemo } from 'react'
import type { ScheduleEvent } from './scheduleTypes'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight, SlidersHorizontal, User, Video, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface DayTimelineViewProps {
  date: Date
  events: ScheduleEvent[]
  selectedEventId?: string | null
  onSelectEvent?: (event: ScheduleEvent) => void
  onOpenEventActions?: (event: ScheduleEvent) => void
  onJoinEvent?: (event: ScheduleEvent) => void
  onViewChange?: (view: 'today' | 'week' | 'month') => void
  onPrev?: () => void
  onNext?: () => void
}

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

export function DayTimelineView({
  date,
  events,
  selectedEventId,
  onSelectEvent,
  onOpenEventActions,
  onJoinEvent,
  onViewChange,
  onPrev,
  onNext,
}: DayTimelineViewProps) {
  const slotHeight = 80

  // Filter events for this date
  const dayEvents = useMemo(() => {
    return events.filter(event => {
      if (!event.startsAt) return false
      const eventDate = new Date(event.startsAt)
      return (
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear()
      )
    })
  }, [events, date])

  const isToday = () => {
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

  const totalHeight = TIME_SLOTS.length * slotHeight

  const dateLabel = date.toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'short', 
    day: 'numeric' 
  })

  return (
    <div className="flex h-full flex-col pt-4">
      {/* Header with Date Navigation */}
      <div className="flex items-center justify-between px-8 pb-4">
        <div className="flex items-center gap-1 rounded-lg border bg-muted/30 p-0.5">
          <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-background" onClick={onPrev}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="px-2 text-sm font-semibold">{dateLabel}</span>
          <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-background" onClick={onNext}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Day/Week/Month Tabs */}
          <div className="flex items-center rounded-lg border bg-muted/30 p-0.5">
            <button
              type="button"
              className="rounded-md bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-sm"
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
        <div className="min-w-[600px] rounded-xl border bg-card">
          {/* Header Row */}
          <div className="flex border-b">
            {/* Time label gutter */}
            <div className="w-16 shrink-0 border-r bg-muted/30 flex items-center justify-center py-3">
              <span className="text-xs font-semibold text-muted-foreground">
                {isToday() ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' })}
              </span>
            </div>
            {/* Day column header */}
            <div className={cn(
              "flex-1 py-3 text-center",
              isToday() && "bg-primary/5"
            )}>
              <span className={cn(
                "text-sm font-semibold",
                isToday() ? "text-primary" : "text-foreground"
              )}>
                {date.getDate()}
              </span>
            </div>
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

            {/* Day column with events */}
            <div className={cn(
              "relative flex-1",
              isToday() && "bg-primary/[0.02]"
            )}>
              {/* Hour grid lines */}
              {TIME_SLOTS.map((_, i) => (
                <div
                  key={i}
                  className="absolute left-0 right-0 border-t border-dashed border-muted-foreground/10"
                  style={{ top: i * slotHeight }}
                />
              ))}

              {/* Events */}
              {dayEvents.length === 0 ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <p className="text-sm text-muted-foreground">No scheduled items for this day.</p>
                </div>
              ) : (
                dayEvents.map((event) => {
                  const { top, height } = getEventStyle(event)
                  return (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() => onSelectEvent?.(event)}
                      className={cn(
                        "absolute left-2 right-2 rounded-lg border p-3 text-left transition-all hover:shadow-md",
                        getEventColor(event),
                        selectedEventId === event.id && "ring-2 ring-ring shadow-md"
                      )}
                      style={{ 
                        top: `${top}px`, 
                        height: `${Math.max(60, height)}px`,
                        zIndex: 10
                      }}
                    >
                      <div className="flex flex-col h-full gap-1">
                        <span className="text-[10px] font-medium text-muted-foreground/80">
                          {event.startTime} - {event.endTime}
                        </span>
                        <span className="truncate text-sm font-semibold leading-tight">
                          {event.title}
                        </span>
                        <div className="mt-auto flex items-center gap-1 text-[10px] text-muted-foreground/70">
                          {getEventIcon(event)}
                          <span className="truncate">
                            {event.location || (event.joinable ? 'Video Call' : 'Appointment')}
                          </span>
                        </div>
                      </div>
                    </button>
                  )
                })
              )}
            </div>

            {/* Current time indicator */}
            <CurrentTimeIndicator 
              slotHeight={slotHeight} 
              date={date}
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
  date,
}: { 
  slotHeight: number
  date: Date
}) {
  const now = new Date()
  
  // Only show if this is today
  const isToday = (
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  )
  
  if (!isToday) return null
  
  const dayStartMinutes = 8 * 60
  const dayEndMinutes = 18 * 60
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  
  // Only show if within business hours
  if (currentMinutes < dayStartMinutes || currentMinutes > dayEndMinutes) return null
  
  const totalDayMinutes = dayEndMinutes - dayStartMinutes
  const top = ((currentMinutes - dayStartMinutes) / totalDayMinutes) * (TIME_SLOTS.length * slotHeight)
  
  return (
    <div
      className="absolute z-20 flex items-center pointer-events-none"
      style={{ 
        top: `${top}px`,
        left: '64px',
        right: '0'
      }}
    >
      <div className="h-2 w-2 rounded-full bg-red-500 -ml-1" />
      <div className="h-px flex-1 bg-red-500" />
    </div>
  )
}
