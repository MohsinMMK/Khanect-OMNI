"use client"

import { useState } from "react"
import { SidebarSimple, CaretRight, CaretLeft } from "@/components/icons/phosphor"
import { cn } from "@/lib/utils"
import { RightSidebar } from "@/features/dashboard/components/RightSidebar"
import { ProviderRightSidebar } from "@/features/provider/components/ProviderRightSidebar"

export type PersonaType = "admin" | "provider" | "facilities" | "fulfillment"

interface RightSidebarDrawerProps {
  persona: PersonaType
}

export function RightSidebarDrawer({ persona }: RightSidebarDrawerProps) {
  const [isOpen, setIsOpen] = useState(false)

  const SidebarComponent = persona === "admin" ? RightSidebar : ProviderRightSidebar

  const toggleSidebar = () => setIsOpen(!isOpen)

  return (
    <div className="flex shrink-0 h-full">
      {/* Sidebar Panel - slides in from right */}
      <div
        className={cn(
          "h-full bg-background border-l transition-all duration-200 ease-in-out overflow-hidden",
          isOpen ? "w-fit opacity-100" : "w-0 opacity-0 border-l-0"
        )}
      >
        {isOpen && <SidebarComponent />}
      </div>

      {/* Toggle Bar - always visible on the right edge */}
      <button
        onClick={toggleSidebar}
        className={cn(
          "flex flex-col items-center justify-center",
          "w-8 h-24 shrink-0",
          "bg-background hover:bg-muted transition-colors",
          "border-l",
          isOpen ? "rounded-none" : "rounded-l-lg border-l shadow-sm"
        )}
        title={isOpen ? "Close sidebar" : "Open sidebar"}
      >
        {isOpen ? (
          <CaretRight className="h-4 w-4 text-muted-foreground" />
        ) : (
          <CaretLeft className="h-4 w-4 text-muted-foreground" />
        )}
      </button>
    </div>
  )
}
