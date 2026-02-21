'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, RefreshCw, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Timeline } from './Timeline'

const DAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']

// Get week number for a given date
function getWeekNumber(date: Date): number {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1)
  const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7)
}

export function RightSidebar() {
  const [currentDate, setCurrentDate] = useState(new Date())

  const today = new Date()
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDayOfMonth = new Date(year, month, 1)
  const lastDayOfMonth = new Date(year, month + 1, 0)

  // Adjust for Monday start (0 = Monday, 6 = Sunday)
  let firstDayIndex = firstDayOfMonth.getDay() - 1
  if (firstDayIndex < 0) firstDayIndex = 6

  const daysInMonth = lastDayOfMonth.getDate()

  const monthName = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  })

  const shortMonthName = currentDate.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric'
  })

  const goToPrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  const isToday = (day: number) => {
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    )
  }

  // Create calendar grid with weeks
  const calendarWeeks: { weekNumber: number; days: (number | null)[] }[] = []
  let currentWeek: (number | null)[] = []

  // Add empty cells for days before the first day of the month
  for (let i = 0; i < firstDayIndex; i++) {
    currentWeek.push(null)
  }

  // Add days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    currentWeek.push(day)

    if (currentWeek.length === 7) {
      const weekDate = new Date(year, month, day)
      calendarWeeks.push({
        weekNumber: getWeekNumber(weekDate),
        days: currentWeek
      })
      currentWeek = []
    }
  }

  // Fill the last week with empty cells if needed
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null)
    }
    const lastDay = currentWeek.filter(d => d !== null).pop() || daysInMonth
    const weekDate = new Date(year, month, lastDay as number)
    calendarWeeks.push({
      weekNumber: getWeekNumber(weekDate),
      days: currentWeek
    })
  }

  return (
    <aside className="w-96 shrink-0 bg-background flex flex-col h-full">
      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 scrollbar-hide">
        {/* Calendar Section */}
        <div>
        {/* Month Header - Centered with pink pill */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={goToPrevMonth}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="px-4 py-1 bg-accent-pink rounded-full text-sm font-medium">
            {shortMonthName}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={goToNextMonth}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Day Headers - Week number on the right */}
        <div className="grid grid-cols-[repeat(7,1fr)_auto] gap-1 mb-2">
          {DAYS.map(day => (
            <div
              key={day}
              className="text-center text-[10px] font-medium text-muted-foreground py-1"
            >
              {day}
            </div>
          ))}
          <div className="w-8" /> {/* Week number spacer */}
        </div>

        {/* Calendar Grid with Week Numbers on the right */}
        <div className="space-y-2">
          {calendarWeeks.map((week, weekIndex) => (
            <div key={weekIndex} className="grid grid-cols-[repeat(7,1fr)_auto] gap-1">
              {/* Days */}
              {week.days.map((day, dayIndex) => (
                <div key={dayIndex} className="aspect-square flex items-center justify-center">
                  {day !== null && (
                    <button
                      className={cn(
                        'h-8 w-8 rounded-full text-sm font-medium transition-colors',
                        'hover:bg-muted',
                        isToday(day) && 'bg-accent-pink text-foreground font-semibold',
                        !isToday(day) && 'text-foreground'
                      )}
                    >
                      {day}
                    </button>
                  )}
                </div>
              ))}

              {/* Week Number on the right */}
              <div className="w-8 text-[10px] text-muted-foreground/60 flex items-center justify-center">
                W{week.weekNumber}
              </div>
            </div>
          ))}
        </div>

        {/* Add Event Button Row with sync/export icons */}
        <div className="flex gap-2 mt-6">
          <Button
            size="sm"
            className="flex-1 gap-2 bg-foreground text-background hover:bg-foreground/90 rounded-full"
          >
            <Plus className="h-4 w-4" />
            Add event
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
          >
            <Calendar className="h-4 w-4" />
          </Button>
        </div>
      </div>

        {/* Divider */}
        <div className="h-px bg-border" />

        {/* Timeline Section */}
        <Timeline />
      </div>

      {/* Fixed button at bottom */}
      <div className="p-6 pt-0">
        <Button className="w-full bg-foreground text-background hover:bg-foreground/90 rounded-full">
          View all details
        </Button>
      </div>
    </aside>
  )
}
