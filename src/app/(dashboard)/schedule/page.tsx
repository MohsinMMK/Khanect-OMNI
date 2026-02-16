'use client'

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useTenant } from '@/features/auth/context/TenantContext'
import { ScheduleHeader } from '@/features/schedule/components/ScheduleHeader'
import { WeekGrid } from '@/features/schedule/components/WeekGrid'
import { mockScheduleEvents } from '@/features/schedule/components/mockScheduleData'

export default function SchedulePage() {
  const { profile, isLoading } = useTenant()

  // View state: 'today' | 'week' | 'month'
  const [view, setView] = useState<'today' | 'week' | 'month'>('week')

  // Week start state (always Monday of the current/selected week)
  const [weekStart, setWeekStart] = useState<Date>(() => {
    const today = new Date()
    const day = today.getDay() // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    // If Sunday (0), go back 6 days to Monday; otherwise go back (day - 1) days
    const diff = day === 0 ? -6 : 1 - day
    const monday = new Date(today)
    monday.setDate(today.getDate() + diff)
    monday.setHours(0, 0, 0, 0) // Reset time to midnight
    return monday
  })

  // Compute weekDays array (Monday to Sunday) - only recalculates when weekStart changes
  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(weekStart)
      date.setDate(weekStart.getDate() + i)
      return date
    })
  }, [weekStart])

  // Navigation functions
  const goToPrevWeek = () => {
    setWeekStart((prev) => {
      const newDate = new Date(prev)
      newDate.setDate(prev.getDate() - 7)
      return newDate
    })
  }

  const goToNextWeek = () => {
    setWeekStart((prev) => {
      const newDate = new Date(prev)
      newDate.setDate(prev.getDate() + 7)
      return newDate
    })
  }

  const goToToday = () => {
    const today = new Date()
    const day = today.getDay()
    const diff = day === 0 ? -6 : 1 - day
    const monday = new Date(today)
    monday.setDate(today.getDate() + diff)
    monday.setHours(0, 0, 0, 0)
    setWeekStart(monday)
    setView('week')
  }

  // Loading state (follows pattern from dashboard/page.tsx)
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <div className="bg-cream px-8 pt-4 pb-3 border-b border-muted-foreground/10">
        <ScheduleHeader
          weekStart={weekStart}
          weekDays={weekDays}
          view={view}
          onViewChange={setView}
          onPrevWeek={goToPrevWeek}
          onNextWeek={goToNextWeek}
          onToday={goToToday}
        />
      </div>
      <div className="flex-1">
        <motion.div key={view} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} className="h-full">
          <WeekGrid weekDays={weekDays} events={mockScheduleEvents} />
        </motion.div>
      </div>
    </div>
  )
}
