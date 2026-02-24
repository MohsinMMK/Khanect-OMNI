"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, Plus, Clock, UserCheck, AlertCircle, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"


const DAYS = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"]

// Mock data for provider's schedule
const TODAY_APPOINTMENTS = [
  { id: 1, time: "09:00", patient: "Sarah Johnson", type: "Follow-up", status: "completed" },
  { id: 2, time: "09:30", patient: "Michael Chen", type: "New Consult", status: "in-progress" },
  { id: 3, time: "10:00", patient: "Emily Davis", type: "Check-up", status: "upcoming" },
  { id: 4, time: "10:30", patient: "Robert Wilson", type: "Follow-up", status: "upcoming" },
  { id: 5, time: "11:00", patient: "Lisa Anderson", type: "Lab Review", status: "upcoming" },
]

const QUICK_STATS = [
  { label: "Seen Today", value: 8, icon: UserCheck },
  { label: "Pending", value: 4, icon: Clock },
  { label: "Alerts", value: 2, icon: AlertCircle },
]

export function ProviderRightSidebar() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDayOfMonth = new Date(year, month, 1)
  const lastDayOfMonth = new Date(year, month + 1, 0)

  let firstDayIndex = firstDayOfMonth.getDay() - 1
  if (firstDayIndex < 0) firstDayIndex = 6

  const daysInMonth = lastDayOfMonth.getDate()

  const monthName = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  })

  const shortMonthName = currentDate.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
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

  // Create calendar grid
  const calendarDays: (number | null)[] = []
  for (let i = 0; i < firstDayIndex; i++) {
    calendarDays.push(null)
  }
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day)
  }

  return (
    <aside className="w-96 shrink-0 bg-background flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 scrollbar-hide">
        {/* Calendar Section */}
        <div>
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

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {DAYS.map((day) => (
              <div
                key={day}
                className="text-center text-[10px] font-medium text-muted-foreground py-1"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => (
              <div key={index} className="aspect-square flex items-center justify-center">
                {day !== null && (
                  <button
                    className={cn(
                      "h-8 w-8 rounded-full text-sm font-medium transition-colors",
                      "hover:bg-muted",
                      isToday(day) && "bg-accent-pink text-foreground font-semibold",
                      !isToday(day) && "text-foreground"
                    )}
                  >
                    {day}
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2 mt-6">
            <Button
              size="sm"
              className="flex-1 gap-2 bg-foreground text-background hover:bg-foreground/90 rounded-full"
            >
              <Plus className="h-4 w-4" />
              New Appointment
            </Button>
            <Button variant="outline" size="icon" className="h-8 w-8">
              <Calendar className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-border" />

        {/* Today's Schedule */}
        <div>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            Today&apos;s Schedule
          </h3>
          <div className="space-y-2">
            {TODAY_APPOINTMENTS.map((apt) => (
              <div
                key={apt.id}
                className={cn(
                  "p-3 rounded-lg border transition-colors",
                  apt.status === "in-progress"
                    ? "bg-accent/10 border-accent"
                    : apt.status === "completed"
                    ? "bg-muted/50 border-transparent opacity-60"
                    : "bg-card border-border hover:border-muted-foreground/30"
                )}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium">{apt.patient}</p>
                    <p className="text-xs text-muted-foreground">{apt.type}</p>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">
                    {apt.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-border" />

        {/* Quick Stats */}
        <div>
          <h3 className="text-sm font-semibold mb-3">Quick Stats</h3>
          <div className="grid grid-cols-3 gap-2">
            {QUICK_STATS.map((stat) => (
              <div
                key={stat.label}
                className="p-3 rounded-lg bg-muted/50 text-center"
              >
                <stat.icon className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                <p className="text-lg font-semibold">{stat.value}</p>
                <p className="text-[10px] text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fixed button at bottom */}
      <div className="p-6 pt-0">
        <Button className="w-full bg-foreground text-background hover:bg-foreground/90 rounded-full">
          View Full Schedule
        </Button>
      </div>
    </aside>
  )
}
