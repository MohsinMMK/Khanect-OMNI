'use client'

import { useState } from 'react'
import { Plus, RefreshCw, Calendar as CalendarIcon } from '@/components/icons/phosphor'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Timeline } from './Timeline'
import { createDashboardReferenceDate } from '../lib/reference-date'

export function RightSidebar() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(() => createDashboardReferenceDate())

  // Handle date selection from calendar
  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date)
  }

  // Handle add event button click
  const handleAddEvent = () => {
    // TODO: Implement add event modal/navigation
    console.log("Add event clicked")
  }

  // Handle refresh/sync button click
  const handleRefresh = () => {
    // TODO: Implement refresh/sync functionality
    console.log("Refresh clicked")
    // For now, just reset to reference date
    setSelectedDate(createDashboardReferenceDate())
  }

  // Handle calendar view button click
  const handleCalendarView = () => {
    // TODO: Navigate to full schedule page
    console.log("Calendar view clicked")
  }

  return (
    <aside className="shrink-0 bg-background flex flex-col h-full w-fit">
      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 scrollbar-hide">
        {/* Calendar Section */}
        <div className="w-fit">
          <Calendar
            mode="single"
            showWeekNumber
            month={selectedDate}
            selected={selectedDate}
            onSelect={handleDateSelect}
            formatters={{ formatWeekNumberHeader: () => "W" }}
            classNames={{ week_number_header: "text-muted-foreground/20 text-xs font-medium" }}
          />

          {/* Add Event Button Row with sync/export icons */}
          <div className="flex gap-2 mt-6">
            <Button
              size="sm"
              className="flex-1 gap-2 bg-foreground text-background hover:bg-foreground/90 rounded-lg"
              onClick={handleAddEvent}
            >
              <Plus className="h-4 w-4" />
              Add event
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={handleRefresh}
              title="Refresh"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={handleCalendarView}
              title="View Calendar"
            >
              <CalendarIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-border" />

        {/* Timeline Section */}
        <Timeline selectedDate={selectedDate} />
      </div>

    </aside>
  )
}
