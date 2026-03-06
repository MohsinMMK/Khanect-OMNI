'use client'

import { useMemo } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, SlidersHorizontal, User, Video, MapPin } from '@/components/icons/phosphor'
import type { ScheduleEvent } from './scheduleTypes'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface MonthCalendarViewProps {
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

export function MonthCalendarView({
  referenceDate,
  events,
  selectedEventId,
  onSelectEvent,
  onOpenEventActions,
  onDateSelect,
  onViewChange,
}: MonthCalendarViewProps) {
  // Ensure referenceDate is valid
  const safeDate = referenceDate instanceof Date && !isNaN(referenceDate.getTime()) 
    ? referenceDate 
    : new Date()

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

  // Generate calendar days - ONLY current month
  const calendarDays = useMemo(() => {
    const year = safeDate.getFullYear()
    const month = safeDate.getMonth()
    
    // First day of the month
    const firstDayOfMonth = new Date(year, month, 1)
    // Last day of the month
    const lastDayOfMonth = new Date(year, month + 1, 0)
    
    // Get the day of week for the 1st (0 = Sunday, 1 = Monday, etc.)
    const firstDayWeekday = firstDayOfMonth.getDay()
    // Convert to Monday-based (0 = Monday, 6 = Sunday)
    const mondayBasedFirstDay = firstDayWeekday === 0 ? 6 : firstDayWeekday - 1
    
    // Total days in month
    const daysInMonth = lastDayOfMonth.getDate()
    
    // Calculate total cells needed (always show 6 weeks = 42 days for consistency)
    const totalCells = 42
    
    const days: (Date | null)[] = []
    
    // Add empty slots for days before the 1st
    for (let i = 0; i < mondayBasedFirstDay; i++) {
      days.push(null)
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day))
    }
    
    // Add empty slots to fill the grid
    const remainingCells = totalCells - days.length
    for (let i = 0; i < remainingCells; i++) {
      days.push(null)
    }
    
    return days
  }, [safeDate])

  // Chunk into weeks
  const weeks = useMemo(() => {
    const result: (Date | null)[][] = []
    for (let i = 0; i < calendarDays.length; i += 7) {
      result.push(calendarDays.slice(i, i + 7))
    }
    return result
  }, [calendarDays])

  const isToday = (date: Date) => {
    const today = new Date()
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    )
  }

  // Get ISO week number
  const getISOWeekNumber = (date: Date): number => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    const dayNum = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - dayNum)
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
  }

  // Get event color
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
            <span className="rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700">
              Week {safeDate ? getISOWeekNumber(safeDate) : 1}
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

      {/* Month Calendar Grid */}
      <div className="flex-1 overflow-auto px-8 pb-4">
        <div className="h-full min-w-[800px] rounded-xl border bg-card">
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 border-b bg-muted/30">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 auto-rows-fr h-[calc(100%-40px)]">
            {calendarDays.map((date, index) => {
              if (!date) {
                return (
                  <div
                    key={index}
                    className="border-r border-b last:border-r-0 bg-muted/10"
                  />
                )
              }

              const dayEvents = getEventsForDate(date)
              const today = isToday(date)

              return (
                <div
                  key={index}
                  className={cn(
                    "border-r border-b last:border-r-0 p-2 min-h-[100px] transition-colors hover:bg-accent/30 cursor-pointer",
                    today && "bg-primary/5"
                  )}
                  onClick={() => onDateSelect?.(date)}
                >
                  {/* Day number */}
                  <div
                    className={cn(
                      "mb-1 flex h-6 w-6 items-center justify-center rounded-md text-xs font-medium",
                      today
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground"
                    )}
                  >
                    {date.getDate()}
                  </div>

                  {/* Events list */}
                  <div className="flex flex-col gap-0.5">
                    {dayEvents.slice(0, 4).map((event) => (
                      <button
                        key={event.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onSelectEvent?.(event)
                        }}
                        className={cn(
                          'truncate rounded px-1.5 py-0.5 text-left text-[10px] font-medium transition-colors',
                          selectedEventId === event.id
                            ? 'bg-primary text-primary-foreground'
                            : getEventColor(event)
                        )}
                        title={`${event.startTime} - ${event.title}`}
                      >
                        <div className="flex items-center gap-1">
                          {getEventIcon(event)}
                          <span className="truncate">{event.startTime} {event.title}</span>
                        </div>
                      </button>
                    ))}
                    {dayEvents.length > 4 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onOpenEventActions?.(dayEvents[4])
                        }}
                        className="text-left text-[10px] text-muted-foreground hover:text-foreground"
                      >
                        +{dayEvents.length - 4} more
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
