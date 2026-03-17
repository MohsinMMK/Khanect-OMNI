"use client"

import { AdminCalendarSidebar } from "./AdminCalendarSidebar"
import { ProviderCalendarSidebar } from "./ProviderCalendarSidebar"

export type PersonaType = "admin" | "provider" | "facilities" | "fulfillment"

interface CalendarSidebarProps {
  persona: PersonaType
}

export function CalendarSidebar({ persona }: CalendarSidebarProps) {
  if (persona === "provider") {
    return <ProviderCalendarSidebar />
  }
  return <AdminCalendarSidebar />
}
