"use client"

import { useState } from "react"
import { CaretRight, CaretLeft } from "@/components/icons/phosphor"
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
    <>
      {/* Floating Toggle Button - fixed on right edge */}
      <button
        onClick={toggleSidebar}
        className={cn(
          "fixed right-0 top-1/2 -translate-y-1/2 z-50",
          "flex items-center justify-center",
          "w-6 h-20",
          "bg-background hover:bg-muted transition-all duration-200",
          "border border-r-0 rounded-l-md shadow-md",
          isOpen && "translate-x-0"
        )}
        title={isOpen ? "Close sidebar" : "Open sidebar"}
      >
        {isOpen ? (
          <CaretRight className="h-4 w-4 text-muted-foreground" />
        ) : (
          <CaretLeft className="h-4 w-4 text-muted-foreground" />
        )}
      </button>

      {/* Floating Drawer - overlays content */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-transparent"
            onClick={() => setIsOpen(false)}
          />
          {/* Drawer Panel */}
          <div
            className={cn(
              "fixed right-0 top-0 bottom-0 z-50",
              "w-fit h-full",
              "bg-background border-l shadow-xl",
              "animate-in slide-in-from-right duration-200"
            )}
          >
            <SidebarComponent />
          </div>
        </>
      )}
    </>
  )
}
