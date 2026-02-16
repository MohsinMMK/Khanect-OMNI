'use client'

import { useTenant } from '@/features/auth/context/TenantContext'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, ChevronDown, RefreshCw, Pencil, Plus } from 'lucide-react'

interface ScheduleHeaderProps {
  weekStart: Date
  weekDays: Date[]
  view: 'today' | 'week' | 'month'
  onViewChange: (view: 'today' | 'week' | 'month') => void
  onPrevWeek: () => void
  onNextWeek: () => void
  onToday: () => void
}

export function ScheduleHeader({
  weekStart,
  weekDays,
  view,
  onViewChange,
  onPrevWeek,
  onNextWeek,
  onToday,
}: ScheduleHeaderProps) {
  const { profile } = useTenant()
  const displayName = profile?.full_name || 'Doctor'

  // Week range text formatter
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 6)

  const formatRange = () => {
    const startMonth = weekStart.toLocaleDateString('en-US', { month: 'short' })
    const endMonth = weekEnd.toLocaleDateString('en-US', { month: 'short' })
    const startDay = weekStart.getDate()
    const endDay = weekEnd.getDate()
    const year = weekEnd.getFullYear()

    if (startMonth === endMonth) {
      return `${startMonth} ${startDay} – ${endDay}, ${year}`
    }
    return `${startMonth} ${startDay} – ${endMonth} ${endDay}, ${year}`
  }

  return (
    <div className="flex items-start justify-between mb-2">
      {/* Left section */}
      <div>
        {/* Greeting */}
        <h1 className="text-2xl font-semibold text-foreground">
          Stay up to date, Dr. {displayName}
        </h1>

        {/* Date range pill with navigation arrows */}
        <div className="flex items-center gap-2 mt-3">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onPrevWeek}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <button className="flex items-center gap-2 px-4 py-2 bg-cream-dark rounded-full text-sm font-medium text-foreground hover:bg-cream transition-colors">
            {formatRange()}
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onNextWeek}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">
        {/* View Toggle Pill Group */}
        <div className="flex items-center bg-cream-dark rounded-full p-1">
          {(['today', 'week', 'month'] as const).map((v) => (
            <button
              key={v}
              onClick={() => {
                onViewChange(v)
                if (v === 'today') onToday()
              }}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-colors capitalize',
                view === v
                  ? 'bg-sidebar text-white'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {v === 'today' ? 'Today' : v === 'week' ? 'Week' : 'Month'}
            </button>
          ))}
        </div>

        {/* Sync icon button */}
        <Button variant="outline" size="icon" className="h-9 w-9 rounded-lg">
          <RefreshCw className="h-4 w-4" />
        </Button>

        {/* Edit icon button */}
        <Button variant="outline" size="icon" className="h-9 w-9 rounded-lg">
          <Pencil className="h-4 w-4" />
        </Button>

        {/* Add event button */}
        <Button className="gap-2 bg-foreground text-background hover:bg-foreground/90 rounded-full px-5">
          <Plus className="h-4 w-4" />
          Add event
        </Button>
      </div>
    </div>
  )
}
