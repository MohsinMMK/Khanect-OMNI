'use client'

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useTenant } from '@/features/auth/context/TenantContext'
import { ScheduleHeader } from '@/features/schedule/components/ScheduleHeader'
import { WeekGrid } from '@/features/schedule/components/WeekGrid'
import { mockScheduleEvents } from '@/features/schedule/components/mockScheduleData'

const getWeekStart = (baseDate: Date = new Date()) => {
  const day = baseDate.getDay()
  const diff = day === 0 ? -6 : 1 - day
  const monday = new Date(baseDate)
  monday.setDate(baseDate.getDate() + diff)
  monday.setHours(0, 0, 0, 0)
  return monday
}

export function SchedulePageContent() {
  const { isLoading } = useTenant()
  const [view, setView] = useState<'today' | 'week' | 'month'>('week')
  const [weekStart, setWeekStart] = useState<Date>(() => getWeekStart())

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(weekStart)
      date.setDate(weekStart.getDate() + i)
      return date
    })
  }, [weekStart])

  const goToPrevWeek = () => {
    setWeekStart((prev) => {
      const next = new Date(prev)
      next.setDate(prev.getDate() - 7)
      return next
    })
  }

  const goToNextWeek = () => {
    setWeekStart((prev) => {
      const next = new Date(prev)
      next.setDate(prev.getDate() + 7)
      return next
    })
  }

  const goToToday = () => {
    setWeekStart(getWeekStart())
    setView('week')
  }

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
        <motion.div
          key={view}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="h-full"
        >
          <WeekGrid weekDays={weekDays} events={mockScheduleEvents} />
        </motion.div>
      </div>
    </div>
  )
}
