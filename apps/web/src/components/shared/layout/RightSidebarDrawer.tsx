"use client"

import { useState } from "react"
import { Calendar } from "@/components/icons/phosphor"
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
      {/* Fixed Slim Sidebar - Right Edge */}
      <div
        className={cn(
          "fixed right-0 top-16 bottom-0 z-40",
          "w-12",
          "bg-background/80 backdrop-blur-sm",
          "border-l border-border/50",
          "flex flex-col items-center pt-4"
        )}
      >
        {/* Calendar Icon - Opens Drawer */}
        <button
          onClick={() => setIsOpen(true)}
          className={cn(
            "flex items-center justify-center",
            "w-8 h-8 rounded-md",
            "text-muted-foreground hover:text-foreground hover:bg-muted",
            "transition-colors"
          )}
          title="Open calendar"
        >
          <Calendar className="h-4 w-4" />
        </button>
      </div>

      {/* Floating Drawer - Opens when calendar clicked */}
      {isOpen && (
        <>
          {/* Backdrop - click to close */}
          <div
            className="fixed inset-0 z-50 bg-black/20"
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
            <SidebarComponent />
          </div>
        </>
      )}
    </>
  )
}
