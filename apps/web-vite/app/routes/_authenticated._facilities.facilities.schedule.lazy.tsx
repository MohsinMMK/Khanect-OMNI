import { createLazyFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { scheduleWindowQueryOptions } from '@khanect/data-layer'
import { createWebRuntime } from '../lib/data-layer/runtime'
import { Calendar, Clock, WarningCircle, User } from '@phosphor-icons/react'
import { useMemo } from 'react'

const webRuntime = createWebRuntime()

export const Route = createLazyFileRoute('/_authenticated/_facilities/facilities/schedule')({
  component: FacilitiesSchedulePage,
})

function FacilitiesSchedulePage() {
  const now = new Date()
  const weekStart = useMemo(() => {
    const d = new Date(now)
    d.setDate(now.getDate() - now.getDay())
    d.setHours(0, 0, 0, 0)
    return d
  }, [now])

  const weekEnd = useMemo(() => {
    const d = new Date(weekStart)
    d.setDate(weekStart.getDate() + 7)
    return d
  }, [weekStart])

  const { data } = useSuspenseQuery(
    scheduleWindowQueryOptions(webRuntime, {
      from: weekStart.toISOString(),
      to: weekEnd.toISOString(),
    })
  )

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  // Group events by day
  const eventsByDay = useMemo(() => {
    const grouped: Record<number, typeof data.events> = {
      0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [],
    }
    for (const event of data.events) {
      // Use dayIndex from the event if available, otherwise calculate
      const date = new Date(event.scheduledAt)
      const dayIndex = date.getDay()
      if (!grouped[dayIndex]) grouped[dayIndex] = []
      grouped[dayIndex].push(event)
    }
    // Sort events within each day by time
    for (const day of Object.keys(grouped)) {
      grouped[Number(day)].sort((a, b) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
      )
    }
    return grouped
  }, [data.events])

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Schedule</h1>
        <p className="text-muted-foreground mt-1">
          Weekly schedule and shift assignments
        </p>
      </div>

      {data.warning && (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 flex items-center gap-3">
          <WarningCircle className="h-5 w-5 text-yellow-600" />
          <p className="text-sm text-yellow-800">{data.warning}</p>
        </div>
      )}

      <div className="rounded-xl border bg-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <span className="font-medium">
              {weekStart.toLocaleDateString()} - {weekEnd.toLocaleDateString()}
            </span>
          </div>
          <span className="text-sm text-muted-foreground">
            {data.events.length} events
          </span>
        </div>

        <div className="grid grid-cols-7 gap-4">
          {dayNames.map((day, index) => (
            <div key={day} className="text-center">
              <div className="font-medium text-sm text-muted-foreground mb-3">{day}</div>
              <div className="space-y-2 min-h-[100px]">
                {eventsByDay[index]?.map((event) => (
                  <div
                    key={event.id}
                    className={`rounded-lg p-3 text-left text-xs ${
                      event.status === 'completed'
                        ? 'bg-green-50 border border-green-200'
                        : event.status === 'cancelled'
                          ? 'bg-red-50 border border-red-200'
                          : 'bg-blue-50 border border-blue-200'
                    }`}
                  >
                    <div className="font-medium truncate">{event.reason || 'Appointment'}</div>
                    <div className="flex items-center gap-1 mt-1 text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {new Date(event.scheduledAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                    {event.patientId && (
                      <div className="flex items-center gap-1 mt-1 text-muted-foreground">
                        <User className="h-3 w-3" />
                        Patient
                      </div>
                    )}
                  </div>
                ))}
                {eventsByDay[index]?.length === 0 && (
                  <div className="text-xs text-muted-foreground py-4">
                    No events
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
