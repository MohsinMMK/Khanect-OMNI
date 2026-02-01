'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

type TimelineEvent = {
  id: string
  time: string
  title: string
  location?: string
  color: 'pink' | 'yellow' | 'sage' | 'sky'
  participants?: { name: string; avatar?: string }[]
}

const todayEvents: TimelineEvent[] = [
  {
    id: '1',
    time: '07:00',
    title: 'Morning Rounds',
    location: 'Ward A',
    color: 'pink',
  },
  {
    id: '2',
    time: '07:30',
    title: 'Team Standup',
    location: 'Conference Room',
    color: 'yellow',
    participants: [
      { name: 'Dr. Smith' },
      { name: 'Nurse Johnson' },
      { name: 'Dr. Williams' },
    ],
  },
  {
    id: '3',
    time: '08:00',
    title: 'Patient Consultation',
    location: 'Room 204',
    color: 'sage',
  },
  {
    id: '4',
    time: '09:15',
    title: 'Lab Results Review',
    location: 'Office',
    color: 'sky',
  },
  {
    id: '5',
    time: '10:00',
    title: 'Surgery Prep',
    location: 'OR 3',
    color: 'pink',
  },
]

const colorClasses = {
  pink: 'bg-accent-pink',
  yellow: 'bg-accent-yellow',
  sage: 'bg-accent-sage',
  sky: 'bg-accent-sky',
}

export function Timeline() {
  const [activeTab, setActiveTab] = useState<'time' | 'timeline'>('timeline')

  const today = new Date()
  const dateString = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

  return (
    <div>
      {/* Date Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-foreground">{dateString}</h3>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 bg-cream-dark rounded-lg p-1">
        <button
          onClick={() => setActiveTab('time')}
          className={cn(
            'flex-1 py-1.5 text-xs font-medium rounded-md transition-colors',
            activeTab === 'time'
              ? 'bg-white text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          Time
        </button>
        <button
          onClick={() => setActiveTab('timeline')}
          className={cn(
            'flex-1 py-1.5 text-xs font-medium rounded-md transition-colors',
            activeTab === 'timeline'
              ? 'bg-white text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          Today&apos;s timeline
        </button>
      </div>

      {/* Events List */}
      <div className="space-y-3">
        {todayEvents.map((event) => (
          <div key={event.id} className="flex gap-3">
            {/* Time */}
            <div className="w-12 text-xs text-muted-foreground font-medium pt-0.5">
              {event.time}
            </div>

            {/* Event Card */}
            <div className="flex-1">
              <div className="flex items-start gap-2">
                <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0', colorClasses[event.color])}>
                  <div className="h-2 w-2 rounded-full bg-foreground/30" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{event.title}</p>
                  {event.location && (
                    <p className="text-xs text-muted-foreground">{event.location}</p>
                  )}
                  {event.participants && event.participants.length > 0 && (
                    <div className="flex -space-x-1 mt-1.5">
                      {event.participants.slice(0, 3).map((participant, idx) => (
                        <Avatar key={idx} className="h-5 w-5 border-2 border-white">
                          <AvatarImage src={participant.avatar} />
                          <AvatarFallback className="text-[8px] bg-accent-pink">
                            {participant.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                      ))}
                      {event.participants.length > 3 && (
                        <div className="h-5 w-5 rounded-full bg-cream-dark border-2 border-white flex items-center justify-center">
                          <span className="text-[8px] text-muted-foreground">+{event.participants.length - 3}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* View All Button */}
      <button className="w-full mt-4 py-2 text-sm font-medium text-accent-pink hover:text-accent-pink/80 transition-colors">
        View all details
      </button>
    </div>
  )
}
