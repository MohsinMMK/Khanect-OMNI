'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ChevronDown, Stethoscope, FlaskConical, Users, Ambulance, Activity } from '@/components/icons/phosphor'
import { DASHBOARD_REFERENCE_DATE_LABEL } from '../lib/reference-date'

type TimelineEvent = {
  id: string
  time: string
  endTime: string
  title: string
  location?: string
  icon: 'stethoscope' | 'flask' | 'users' | 'ambulance' | 'activity'
  participants?: { name: string; avatar?: string }[]
  isHighlighted?: boolean
}

const todayEvents: TimelineEvent[] = [
  {
    id: '1',
    time: '07:00',
    endTime: '07:30',
    title: 'Emergency visit',
    location: 'West camp, Room 312',
    icon: 'ambulance',
  },
  {
    id: '2',
    time: '07:30',
    endTime: '07:55',
    title: 'Diagnostic test',
    location: 'East camp, Laboratory, floor 5',
    icon: 'flask',
  },
  {
    id: '3',
    time: '08:00',
    endTime: '09:00',
    title: 'Team daily planning',
    location: 'East camp, Room 200',
    icon: 'users',
    participants: [
      { name: 'Dr. Smith' },
      { name: 'Nurse Johnson' },
      { name: 'Dr. Williams' },
    ],
    isHighlighted: true,
  },
  {
    id: '4',
    time: '09:00',
    endTime: '09:45',
    title: 'Patient Consultation',
    location: 'West camp, Room 312',
    icon: 'stethoscope',
  },
]

// Generate 30-minute time slots from 07:00 to 10:00
const timeSlots = [
  '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00'
]

// Calculate how many 30-min slots an event spans
function getEventSlots(startTime: string, endTime: string): number {
  const [startHour, startMin] = startTime.split(':').map(Number)
  const [endHour, endMin] = endTime.split(':').map(Number)
  const startMinutes = startHour * 60 + startMin
  const endMinutes = endHour * 60 + endMin
  return Math.max(1, Math.ceil((endMinutes - startMinutes) / 30))
}

const iconComponents = {
  stethoscope: Stethoscope,
  flask: FlaskConical,
  users: Users,
  ambulance: Ambulance,
  activity: Activity,
}

interface TimelineProps {
  selectedDate?: Date
}

export const Timeline = React.memo(function Timeline({ selectedDate }: TimelineProps) {
  const dateString = selectedDate 
    ? selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
    : DASHBOARD_REFERENCE_DATE_LABEL

  return (
    <div>
      {/* Date Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-foreground">{dateString}</h3>
      </div>

      {/* Header with Time / Today's timeline and filter */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex text-sm">
          <span className="w-12 text-center text-muted-foreground">Time</span>
          <span className="ml-2 font-medium text-foreground">Today&apos;s timeline</span>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          className="h-7 gap-1 text-xs"
          onClick={() => console.log("Filter clicked")}
        >
          All
          <ChevronDown className="h-3 w-3" />
        </Button>
      </div>

      {/* Timeline Events */}
      <div className="relative flex">
        {/* Time column with vertical line */}
        <div className="relative w-12 shrink-0">
          {/* Vertical solid line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-muted-foreground/20 -translate-x-1/2" />

          {timeSlots.map((timeSlot) => {
            const event = todayEvents.find(e => e.time === timeSlot)
            return (
              <div key={timeSlot} className="h-22 flex items-start justify-center">
                <span className={cn(
                  'text-xs font-medium py-0.5 px-1.5 relative z-10 -mt-2',
                  event?.isHighlighted
                    ? 'bg-primary/20 rounded-full text-foreground'
                    : 'bg-muted text-muted-foreground'
                )}>
                  {timeSlot}
                </span>
              </div>
            )
          })}
        </div>

        {/* Events column - cards positioned absolutely based on start time */}
        <div className="flex-1 min-w-0 ml-2 relative" style={{ height: `${timeSlots.length * 88}px` }}>
          {todayEvents.map((event) => {
            const IconComponent = iconComponents[event.icon]
            const startIndex = timeSlots.indexOf(event.time)
            if (startIndex === -1) return null

            const slots = getEventSlots(event.time, event.endTime)
            const slotHeight = 88 // 5.5rem = 88px (h-22)
            const topPosition = startIndex * slotHeight
            const cardHeight = slots * slotHeight - 6 // subtract 6px gap between cards

            return (
              <div
                key={event.id}
                className="group absolute left-0 right-0 rounded-xl border border-border bg-card shadow-elevated p-3 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-border/80 hover:shadow-xl cursor-pointer"
                style={{ top: `${topPosition}px`, height: `${cardHeight}px` }}
                onClick={() => console.log("Event clicked:", event.id, event.title)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    console.log("Event clicked via keyboard:", event.id, event.title)
                  }
                }}
              >
                {/* Decorative blur orbs - same as bento cards */}
                <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-foreground/5 blur-3xl transition-opacity duration-200 group-hover:opacity-90" />
                <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-24 rounded-full bg-muted blur-3xl" />
                <div className="relative z-10 flex gap-3 h-full">
                  {/* Icon */}
                  <div
                    className={cn(
                      'relative z-10 h-9 w-9 rounded-full flex items-center justify-center shrink-0 bg-muted/50 backdrop-blur-[2px] border border-border',
                      event.isHighlighted && 'ring-2 ring-offset-2 ring-border'
                    )}
                  >
                    <IconComponent className="h-4 w-4 text-foreground/70" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 flex flex-col justify-start">
                    <p className="text-sm font-semibold text-foreground truncate">{event.title}</p>
                    <p className="text-xs text-muted-foreground/70">
                      {event.time} - {event.endTime}
                    </p>
                    {event.location && (
                      <p className="text-xs text-muted-foreground truncate mt-0.5">{event.location}</p>
                    )}
                    {event.participants && event.participants.length > 0 && (
                      <div className="flex -space-x-1.5 mt-2">
                        {event.participants.slice(0, 3).map((participant, idx) => (
                          <Avatar key={idx} className="h-5 w-5 border-2 border-background">
                            <AvatarImage src={participant.avatar} />
                            <AvatarFallback className="text-[8px] bg-muted">
                              {participant.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                        ))}
                        {event.participants.length > 3 && (
                          <div className="h-5 w-5 rounded-full bg-muted border-2 border-background flex items-center justify-center">
                            <span className="text-[8px] text-muted-foreground">+{event.participants.length - 3}</span>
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
