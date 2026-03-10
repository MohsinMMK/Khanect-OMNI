'use client'

import * as React from 'react'
import { useRef, useEffect, useMemo } from 'react'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ChevronDown, Stethoscope, FlaskConical, Users, Ambulance, Activity } from '@/components/icons/phosphor'
import { useTimelineEvents } from '../hooks/useTimelineEvents'
import type { IconType } from '../lib/timeline-events'

const iconComponents: Record<IconType, React.ComponentType<{ className?: string }>> = {
  stethoscope: Stethoscope,
  flask: FlaskConical,
  users: Users,
  ambulance: Ambulance,
  activity: Activity,
}

// 24-hour time slots (48 slots × 30 minutes)
const TIME_SLOTS = Array.from({ length: 48 }, (_, i) => {
  const hour = Math.floor(i / 2)
  const minute = (i % 2) * 30
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
})

const SLOT_HEIGHT = 64 // px
const TOTAL_HEIGHT = TIME_SLOTS.length * SLOT_HEIGHT

interface TimelineProps {
  selectedDate?: Date
}

// Calculate how many 30-min slots an event spans
function getEventSlots(startTime: string, endTime: string): number {
  const [startHour, startMin] = startTime.split(':').map(Number)
  const [endHour, endMin] = endTime.split(':').map(Number)
  const startMinutes = startHour * 60 + startMin
  const endMinutes = endHour * 60 + endMin
  return Math.max(1, Math.ceil((endMinutes - startMinutes) / 30))
}

export const Timeline = React.memo(function Timeline({ selectedDate }: TimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { events, isLoading } = useTimelineEvents(selectedDate ?? new Date())

  // Current time indicator position
  const currentTimePosition = useMemo(() => {
    const now = new Date()
    const hours = now.getHours()
    const minutes = now.getMinutes()
    const slotIndex = hours * 2 + minutes / 30
    return slotIndex * SLOT_HEIGHT
  }, []) // Calculate once on mount

  // Auto-scroll to current time on mount
  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    const containerHeight = container.clientHeight
    const scrollPosition = currentTimePosition - containerHeight / 2

    container.scrollTo({
      top: Math.max(0, scrollPosition),
      behavior: 'smooth',
    })
  }, [currentTimePosition]) // Scroll when position is calculated

  const dateString = selectedDate
    ? selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
    : 'Today'

  const currentTimeString = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

  if (isLoading) {
    return (
      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-foreground">{dateString}</h3>
        </div>
        <div className="h-[400px] flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading schedule...</div>
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Date Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-foreground">{dateString}</h3>
      </div>

      {/* Header with Time / Today's timeline and filter */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex text-sm">
          <span className="w-14 text-center text-muted-foreground">Time</span>
          <span className="ml-2 font-medium text-foreground">Schedule</span>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="h-7 gap-1 text-xs"
          onClick={() => console.log('Filter clicked')}
        >
          All
          <ChevronDown className="h-3 w-3" />
        </Button>
      </div>

      {/* Timeline Container - Fixed height with scroll */}
      <div
        ref={containerRef}
        className="relative flex h-[400px] overflow-y-auto scrollbar-hide"
      >
        {/* Current Time Indicator */}
        <div
          className="absolute left-0 right-0 z-50 pointer-events-none"
          style={{ top: `${currentTimePosition}px`, transform: 'translateY(-50%)' }}
        >
          <div className="flex items-center">
            <span className="w-14 text-xs font-medium text-destructive text-right pr-2">
              {currentTimeString}
            </span>
            <div className="flex-1 h-0.5 bg-destructive" />
          </div>
        </div>

        {/* Time column */}
        <div className="relative w-14 shrink-0">
          {/* Vertical line */}
          <div
            className="absolute left-full top-0 bottom-0 w-px bg-muted-foreground/20"
            style={{ height: `${TOTAL_HEIGHT}px` }}
          />

          {TIME_SLOTS.map((timeSlot) => {
            // Only show label for full hours
            const isHour = timeSlot.endsWith(':00')
            return (
              <div
                key={timeSlot}
                className="flex items-start justify-end pr-2"
                style={{ height: `${SLOT_HEIGHT}px` }}
              >
                {isHour && (
                  <span className="text-xs font-medium text-muted-foreground -mt-2">
                    {timeSlot}
                  </span>
                )}
              </div>
            )
          })}
        </div>

        {/* Events column */}
        <div className="flex-1 min-w-0 ml-2 relative" style={{ height: `${TOTAL_HEIGHT}px` }}>
          {/* Horizontal grid lines */}
          {TIME_SLOTS.map((timeSlot, index) => (
            <div
              key={`line-${timeSlot}`}
              className={cn(
                'absolute left-0 right-0 border-t',
                timeSlot.endsWith(':00') ? 'border-muted-foreground/10' : 'border-dashed border-muted-foreground/5'
              )}
              style={{ top: `${index * SLOT_HEIGHT}px` }}
            />
          ))}

          {/* Event cards */}
          {events.map((event) => {
            const IconComponent = iconComponents[event.icon]
            const startIndex = TIME_SLOTS.indexOf(event.time)
            if (startIndex === -1) return null

            const slots = getEventSlots(event.time, event.endTime)
            const topPosition = startIndex * SLOT_HEIGHT
            const cardHeight = slots * SLOT_HEIGHT - 4 // 4px gap

            return (
              <div
                key={event.id}
                className="group absolute left-1 right-1 rounded-lg border border-border bg-card shadow-sm p-2 overflow-hidden transition-all duration-200 hover:shadow-md cursor-pointer"
                style={{ top: `${topPosition}px`, height: `${cardHeight}px` }}
                onClick={() => console.log('Event clicked:', event.id, event.title)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    console.log('Event clicked via keyboard:', event.id, event.title)
                  }
                }}
              >
                <div className="flex gap-2 h-full">
                  {/* Icon */}
                  <div
                    className={cn(
                      'relative z-10 h-7 w-7 rounded-full flex items-center justify-center shrink-0 bg-muted/50 border border-border',
                      event.isHighlighted && 'ring-2 ring-offset-1 ring-border'
                    )}
                  >
                    <IconComponent className="h-3.5 w-3.5 text-foreground/70" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 flex flex-col justify-start overflow-hidden">
                    <p className="text-xs font-semibold text-foreground truncate">{event.title}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {event.time} - {event.endTime}
                    </p>
                    {cardHeight > 50 && event.location && (
                      <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                        {event.location}
                      </p>
                    )}
                    {cardHeight > 70 && event.participants && event.participants.length > 0 && (
                      <div className="flex -space-x-1 mt-1">
                        {event.participants.slice(0, 2).map((participant, idx) => (
                          <Avatar key={idx} className="h-4 w-4 border border-background">
                            <AvatarFallback className="text-[6px] bg-muted">
                              {participant.name.split(' ').map((n) => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                        ))}
                        {event.participants.length > 2 && (
                          <div className="h-4 w-4 rounded-full bg-muted border border-background flex items-center justify-center">
                            <span className="text-[6px] text-muted-foreground">
                              +{event.participants.length - 2}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
})
