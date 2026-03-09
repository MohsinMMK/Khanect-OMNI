'use client'

import { useRef, useEffect, useMemo, useState, useCallback } from 'react'
import WeekColumnHeaders from './WeekColumnHeaders'
import { ScheduleEventCard } from './ScheduleEventCard'
import { CurrentTimeIndicator } from './CurrentTimeIndicator'
import {
  ScheduleEvent,
  generateTimeSlots,
  getEventPosition,
  computeOverlaps,
  SLOT_HEIGHT,
  FIRST_SLOT_MINUTES,
  SLOT_MINUTES,
  COLUMN_GAP,
  getResponsiveSlotHeight,
} from './scheduleTypes'

interface WeekGridProps {
  weekDays: Date[]
  events: ScheduleEvent[]
  selectedEventId?: string | null
  onSelectEvent?: (event: ScheduleEvent) => void
  onOpenEventActions?: (event: ScheduleEvent) => void
  onJoinEvent?: (event: ScheduleEvent) => void
}

export function WeekGrid({
  weekDays,
  events,
  selectedEventId = null,
  onSelectEvent,
  onOpenEventActions,
  onJoinEvent,
}: WeekGridProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const timeSlots = useMemo(() => generateTimeSlots(), [])

  // Responsive slot height based on viewport
  const [slotHeight, setSlotHeight] = useState(SLOT_HEIGHT)
  useEffect(() => {
    const update = () => setSlotHeight(getResponsiveSlotHeight())
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const totalHeight = timeSlots.length * slotHeight

  // Group events by dayIndex
  const eventsByDay = useMemo(() => {
    const map = new Map<number, ScheduleEvent[]>()
    for (let i = 0; i < 7; i++) map.set(i, [])
    for (const event of events) {
      const dayEvents = map.get(event.dayIndex)
      if (dayEvents) dayEvents.push(event)
    }
    return map
  }, [events])

  // Compute overlaps per day
  const overlapsByDay = useMemo(() => {
    const map = new Map<number, Map<string, { columnIndex: number; totalColumns: number }>>()
    for (let i = 0; i < 7; i++) {
      map.set(i, computeOverlaps(eventsByDay.get(i) || []))
    }
    return map
  }, [eventsByDay])

  // Auto-scroll to current time on mount
  useEffect(() => {
    if (!gridRef.current) return
    const now = new Date()
    const nowMinutes = now.getHours() * 60 + now.getMinutes()
    const scrollTop = ((nowMinutes - FIRST_SLOT_MINUTES) / SLOT_MINUTES) * slotHeight - 100
    gridRef.current.scrollTop = Math.max(0, scrollTop)
  }, [])

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 220px)' }}>
      {/* Sticky column headers */}
      <div className="sticky top-0 z-10 bg-muted/60">
        <WeekColumnHeaders weekDays={weekDays} />
      </div>

      {/* Scrollable grid */}
      <div ref={gridRef} className="flex-1 overflow-y-auto">
        <div className="flex relative" style={{ height: `${totalHeight}px` }}>

          {/* Current time indicator (spans full width) */}
          <CurrentTimeIndicator />

          {/* Time labels column */}
          <div className="w-16 shrink-0 relative">
            {/* Centered vertical line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-muted-foreground/15" />
            {timeSlots.map((slot, i) => (
              <div
                key={slot}
                className="absolute left-0 right-0 flex items-start justify-center"
                style={{ top: `${i * slotHeight}px`, height: `${slotHeight}px` }}
              >
                <span className="text-[11px] text-muted-foreground/60 font-medium -mt-2 bg-muted/60 px-1 relative z-[1]">
                  {slot}
                </span>
              </div>
            ))}
          </div>

          {/* 7-day grid with events */}
          <div className="flex-1 relative">

            {/* Horizontal grid lines */}
            {timeSlots.map((slot, i) => (
              <div
                key={`hline-${slot}`}
                className="absolute left-0 right-0 border-t border-dashed border-muted-foreground/10"
                style={{ top: `${i * slotHeight}px` }}
              />
            ))}
            <div
              className="absolute left-0 right-0 border-t border-dashed border-muted-foreground/10"
              style={{ top: `${totalHeight}px` }}
            />

            {/* Vertical column dividers */}
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={`vline-${i}`}
                className="absolute top-0 bottom-0 border-l border-dashed border-muted-foreground/10"
                style={{ left: `${(i / 7) * 100}%` }}
              />
            ))}

            {/* Event cards */}
            <div className="absolute inset-0 grid grid-cols-7">
              {Array.from({ length: 7 }, (_, dayIndex) => {
                const dayEvents = eventsByDay.get(dayIndex) || []
                const overlaps = overlapsByDay.get(dayIndex)!

                return (
                  <div key={dayIndex} className="relative">
                    {dayEvents.map((event, eventIndex) => {
                      const { top, height } = getEventPosition(event.startTime, event.endTime, slotHeight)
                      const overlap = overlaps.get(event.id) || { columnIndex: 0, totalColumns: 1 }
                      const widthPercent = 100 / overlap.totalColumns
                      const leftPercent = overlap.columnIndex * widthPercent

                      return (
                        <div
                          key={event.id}
                          className="absolute"
                          style={{
                            top: `${top}px`,
                            height: `${height}px`,
                            left: `calc(${leftPercent}% + ${COLUMN_GAP / 2}px)`,
                            width: `calc(${widthPercent}% - ${COLUMN_GAP}px)`,
                          }}
                        >
                          <ScheduleEventCard
                            event={event}
                            index={eventIndex}
                            cardHeight={height}
                            isSelected={selectedEventId === event.id}
                            onSelect={onSelectEvent}
                            onOpenActions={onOpenEventActions}
                            onJoin={onJoinEvent}
                          />
                        </div>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
