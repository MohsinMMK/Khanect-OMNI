"use client"

import { useState } from "react"
import { CaretRight, CaretLeft, Calendar } from "@/components/icons/phosphor"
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

  return (
    <>
      {/* Fixed Toggle Button - always visible on right edge */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "fixed right-0 top-1/2 -translate-y-1/2 z-50",
          "flex items-center justify-center",
          "w-8 h-24",
          "bg-background hover:bg-muted transition-all duration-200",
          "border border-r-0 rounded-l-lg shadow-md",
          isOpen ? "opacity-0 pointer-events-none" : "opacity-100"
        )}
        title="Open sidebar"
      >
        <div className="flex flex-col items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <CaretLeft className="h-3 w-3 text-muted-foreground" />
        </div>
      </button>

      {/* Floating Drawer */}
      {isOpen && (
        <>
          {/* Backdrop - click to close */}
          <div
            className="fixed inset-0 z-40 bg-black/20"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Drawer Panel */}
          <div
            className={cn(
              "fixed right-0 top-0 bottom-0 z-50",
              "w-fit h-full",
              "bg-background border-l shadow-2xl",
              "animate-in slide-in-from-right duration-200"
            )}
          >
            {/* Close button inside drawer */}
            <button
              onClick={() => setIsOpen(false)}
              className={cn(
                "absolute -left-8 top-1/2 -translate-y-1/2",
                "flex items-center justify-center",
                "w-8 h-24",
                "bg-background hover:bg-muted transition-all duration-200",
                "border border-r-0 rounded-l-lg shadow-md"
              )}
              title="Close sidebar"
            >
              <CaretRight className="h-4 w-4 text-muted-foreground" />
            </button>
            
            <SidebarComponent />
          </div>
        </>
      )}
    </>
  )
}
