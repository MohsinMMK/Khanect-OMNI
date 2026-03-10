"use client"

import { useEffect, useMemo, useState } from "react"
import { Plus, Clock, UserCheck, AlertCircle, Calendar as CalendarIcon } from "@/components/icons/phosphor"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"
import { useTenant } from "@/features/auth/context/TenantContext"
import {
  fetchProviderSidebarData,
  type ProviderSidebarAppointment,
  type ProviderSidebarStats,
} from "@/features/schedule/lib/scheduleData"

const EMPTY_STATS: ProviderSidebarStats = {
  seenToday: 0,
  pending: 0,
  alerts: 0,
}

function isSameDay(left: Date, right: Date): boolean {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  )
}

export function ProviderRightSidebar() {
  const { tenant, profile, isLoading: isTenantLoading } = useTenant()
  
  // Initialize as undefined to avoid hydration mismatch
  // Date will be set on client-side mount
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [isClient, setIsClient] = useState(false)
  const [appointments, setAppointments] = useState<ProviderSidebarAppointment[]>([])
  const [stats, setStats] = useState<ProviderSidebarStats>(EMPTY_STATS)
  const [isDataLoading, setIsDataLoading] = useState(true)
  const [dataWarning, setDataWarning] = useState<string | null>(null)

  // Set date and client flag on mount to avoid hydration issues
  useEffect(() => {
    setSelectedDate(new Date())
    setIsClient(true)
  }, [])

  const scheduleTitle = useMemo(() => {
    if (!isClient || !selectedDate) return "Schedule"
    return isSameDay(selectedDate, new Date()) ? "Today's Schedule" : "Schedule"
  }, [selectedDate, isClient])

  const quickStats = useMemo(
    () => [
      { label: "Completed", value: stats.seenToday, icon: UserCheck },
      { label: "Pending", value: stats.pending, icon: Clock },
      { label: "Alerts", value: stats.alerts, icon: AlertCircle },
    ],
    [stats]
  )

  // Load schedule data when date or tenant changes
  useEffect(() => {
    if (isTenantLoading || !selectedDate) return

    let isMounted = true
    const date = selectedDate

    const loadSidebarData = async () => {
      if (!tenant?.id || !profile?.id) {
        if (!isMounted) return
        setAppointments([])
        setStats(EMPTY_STATS)
        setDataWarning("Unable to load schedule data for this account.")
        setIsDataLoading(false)
        return
      }

      try {
        setIsDataLoading(true)
        setDataWarning(null)
        const result = await fetchProviderSidebarData({
          tenantId: tenant.id,
          providerId: profile.id,
          date,
        })

        if (!isMounted) return

        setAppointments(result.appointments)
        setStats(result.stats)
        setDataWarning(result.warning)
      } catch (error) {
        if (!isMounted) return
        const message =
          error instanceof Error && error.message
            ? error.message
            : 'Failed to load provider schedule.'
        setAppointments([])
        setStats(EMPTY_STATS)
        setDataWarning(message)
      } finally {
        if (!isMounted) return
        setIsDataLoading(false)
      }
    }

    void loadSidebarData()

    return () => {
      isMounted = false
    }
  }, [isTenantLoading, tenant?.id, profile?.id, selectedDate])

  // Handle date selection from calendar
  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date)
  }

  // Handle new appointment button click
  const handleNewAppointment = () => {
    // TODO: Implement new appointment modal/navigation
    console.log("New appointment clicked")
  }

  // Handle calendar icon button click
  const handleCalendarView = () => {
    // TODO: Navigate to full calendar view
    console.log("Calendar view clicked")
  }

  // Show loading state while initializing
  if (!isClient || !selectedDate) {
    return (
      <aside className="shrink-0 bg-background flex flex-col h-full w-fit">
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 scrollbar-hide">
          {/* Calendar Skeleton */}
          <div className="w-fit">
            <div className="h-[280px] w-[280px] bg-muted/50 rounded-lg animate-pulse" />
            <div className="flex gap-2 mt-6">
              <div className="flex-1 h-8 bg-muted/50 rounded-lg animate-pulse" />
              <div className="h-8 w-8 bg-muted/50 rounded-lg animate-pulse" />
            </div>
          </div>
          <div className="h-px bg-border" />
          {/* Schedule Skeleton */}
          <div>
            <div className="h-4 w-32 bg-muted/50 rounded animate-pulse mb-3" />
            <div className="flex flex-col gap-2">
              <div className="h-16 bg-muted/50 rounded-lg animate-pulse" />
              <div className="h-16 bg-muted/50 rounded-lg animate-pulse" />
            </div>
          </div>
          <div className="h-px bg-border" />
          {/* Stats Skeleton */}
          <div>
            <div className="h-4 w-24 bg-muted/50 rounded animate-pulse mb-3" />
            <div className="grid grid-cols-3 gap-2">
              <div className="h-20 bg-muted/50 rounded-lg animate-pulse" />
              <div className="h-20 bg-muted/50 rounded-lg animate-pulse" />
              <div className="h-20 bg-muted/50 rounded-lg animate-pulse" />
            </div>
          </div>
        </div>
      </aside>
    )
  }

  return (
    <aside className="shrink-0 bg-background flex flex-col h-full w-fit">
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

          {/* Quick Actions */}
          <div className="flex gap-2 mt-6">
            <Button
              size="sm"
              className="flex-1 gap-2 bg-foreground text-background hover:bg-foreground/90 rounded-lg"
              onClick={handleNewAppointment}
            >
              <Plus className="h-4 w-4" />
              New Appointment
            </Button>
            <Button 
              variant="outline" 
              size="icon" 
              className="h-8 w-8"
              onClick={handleCalendarView}
            >
              <CalendarIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-border" />

        {/* Today's Schedule */}
        <div>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            {scheduleTitle}
          </h3>
          {dataWarning ? (
            <p className="text-xs text-muted-foreground mb-2">{dataWarning}</p>
          ) : null}
          <div className="flex flex-col gap-2">
            {isDataLoading && appointments.length === 0 ? (
              <div className="p-3 rounded-lg border bg-card border-border">
                <p className="text-xs text-muted-foreground">Loading schedule...</p>
              </div>
            ) : appointments.length === 0 ? (
              <div className="p-3 rounded-lg border bg-card border-border">
                <p className="text-xs text-muted-foreground">No appointments scheduled.</p>
              </div>
            ) : (
              appointments.map((apt) => (
                <div
                  key={apt.id}
                  className={cn(
                    "p-3 rounded-lg border transition-colors cursor-pointer",
                    apt.status === "in-progress"
                      ? "bg-accent/10 border-accent"
                      : apt.status === "completed"
                      ? "bg-muted/50 border-transparent opacity-60"
                      : "bg-card border-border hover:border-muted-foreground/30"
                  )}
                  onClick={() => console.log("Appointment clicked:", apt.id)}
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
              ))
            )}
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-border" />

        {/* Quick Stats */}
        <div>
          <h3 className="text-sm font-semibold mb-3">Quick Stats</h3>
          <div className="grid grid-cols-3 gap-2">
            {quickStats.map((stat) => (
              <div
                key={stat.label}
                className="p-3 rounded-lg bg-muted/50 text-center cursor-pointer hover:bg-muted transition-colors"
                onClick={() => console.log("Stat clicked:", stat.label)}
              >
                <stat.icon className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                <p className="text-lg font-semibold">{stat.value}</p>
                <p className="text-[10px] text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

    </aside>
  )
}
