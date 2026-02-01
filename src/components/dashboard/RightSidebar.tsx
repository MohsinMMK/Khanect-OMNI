'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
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
    <aside className="w-72 bg-white border-l border-border p-5 flex flex-col gap-6 overflow-y-auto">
      {/* Calendar Section */}
      <div>
        {/* Month Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-foreground">{monthName}</h3>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={goToPrevMonth}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={goToNextMonth}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Day Headers */}
        <div className="grid grid-cols-[auto_repeat(7,1fr)] gap-1 mb-2">
          <div className="w-8" /> {/* Week number spacer */}
          {DAYS.map(day => (
            <div
              key={day}
              className="text-center text-[10px] font-medium text-muted-foreground py-1"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid with Week Numbers */}
        <div className="space-y-1">
          {calendarWeeks.map((week, weekIndex) => (
            <div key={weekIndex} className="grid grid-cols-[auto_repeat(7,1fr)] gap-1">
              {/* Week Number */}
              <div className="w-8 text-[10px] text-muted-foreground/60 flex items-center justify-center">
                W{week.weekNumber}
              </div>

              {/* Days */}
              {week.days.map((day, dayIndex) => (
                <div key={dayIndex} className="aspect-square flex items-center justify-center">
                  {day !== null && (
                    <button
                      className={cn(
                        'h-7 w-7 rounded-full text-xs font-medium transition-colors',
                        'hover:bg-cream-dark',
                        isToday(day) && 'bg-accent-pink text-foreground font-semibold',
                        !isToday(day) && 'text-foreground'
                      )}
                    >
                      {day}
                    </button>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Add Event Button */}
        <Button
          variant="outline"
          size="sm"
          className="w-full mt-4 gap-2 text-muted-foreground hover:text-foreground"
        >
          <Plus className="h-4 w-4" />
          Add event
        </Button>
      </div>

      {/* Divider */}
      <div className="h-px bg-border" />

      {/* Timeline Section */}
      <Timeline />
    </aside>
  )
}
