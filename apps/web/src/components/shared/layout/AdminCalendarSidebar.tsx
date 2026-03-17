"use client"

import * as React from "react"
import { Plus, RefreshCw, Calendar as CalendarIcon } from "@/components/icons/phosphor"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Timeline } from "@/features/dashboard/components/Timeline"
import { createDashboardReferenceDate } from "@/features/dashboard/lib/reference-date"

export function AdminCalendarSidebar() {
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(() => createDashboardReferenceDate())

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date)
  }

  const handleAddEvent = () => {
    console.log("Add event clicked")
  }

  const handleRefresh = () => {
    console.log("Refresh clicked")
    setSelectedDate(createDashboardReferenceDate())
  }

  const handleCalendarView = () => {
    console.log("Calendar view clicked")
  }

  return (
    <aside className="h-full w-full bg-background flex flex-col">
      <div className="flex-1 overflow-y-auto py-6 px-8 flex flex-col gap-4 scrollbar-hide">
        {/* Calendar Section */}
        <div className="w-full">
          <Calendar
            mode="single"
            showWeekNumber
            month={selectedDate}
            selected={selectedDate}
            onSelect={handleDateSelect}
            formatters={{ formatWeekNumberHeader: () => "W" }}
            classNames={{
              week_number_header: "text-muted-foreground/20 text-xs font-medium w-(--cell-size) h-(--cell-size) flex items-center justify-center",
              week_number: "text-[0.8rem] text-muted-foreground select-none w-(--cell-size) h-full flex items-center justify-center",
              week: "flex w-full items-center mt-0",
            }}
            className="w-full [--cell-size:--spacing(9)]"
          />

          {/* Add Event Button Row */}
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
