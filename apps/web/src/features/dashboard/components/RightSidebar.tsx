'use client'

import { useState } from 'react'
import { Plus, RefreshCw, Calendar as CalendarIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Timeline } from './Timeline'

export function RightSidebar() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())

  return (
    <aside className="shrink-0 bg-background flex flex-col h-full w-fit">
      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 scrollbar-hide">
        {/* Calendar Section */}
        <div className="w-fit">
          <Calendar
            mode="single"
            showWeekNumber
            selected={selectedDate}
            onSelect={setSelectedDate}
            formatters={{ formatWeekNumberHeader: () => "W" }}
            classNames={{ week_number_header: "text-muted-foreground/20 text-xs font-medium" }}
          />

          {/* Add Event Button Row with sync/export icons */}
          <div className="flex gap-2 mt-6">
            <Button
              size="sm"
              className="flex-1 gap-2 bg-foreground text-background hover:bg-foreground/90 rounded-lg"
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
              <CalendarIcon className="h-4 w-4" />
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
