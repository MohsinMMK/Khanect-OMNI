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

  const toggleDrawer = () => setIsOpen(!isOpen)

  return (
    <>
      {/* Fixed Slim Sidebar - Right Edge */}
      <div
        className={cn(
          "fixed right-0 top-16 bottom-0 z-50",
          "w-12",
          "bg-background/80 backdrop-blur-sm",
          "border-l border-border/50",
          "flex flex-col items-center pt-4"
        )}
      >
        {/* Calendar Icon - Toggles Drawer */}
        <button
          onClick={toggleDrawer}
          className={cn(
            "flex items-center justify-center",
            "w-8 h-8 rounded-md",
            "transition-colors",
            isOpen 
              ? "text-foreground bg-muted" 
              : "text-muted-foreground hover:text-foreground hover:bg-muted"
          )}
          title={isOpen ? "Close calendar" : "Open calendar"}
        >
          <Calendar className="h-4 w-4" />
        </button>
      </div>

      {/* Drawer - Slides out from behind the slim sidebar */}
      <div
        className={cn(
          "fixed top-16 bottom-0 z-40",
          "transition-all duration-200 ease-in-out",
          isOpen 
            ? "right-12 opacity-100 visible" 
            : "right-0 opacity-0 invisible"
        )}
      >
        <div className="h-full w-fit bg-background border-l shadow-xl">
          <SidebarComponent />
        </div>
      </div>
    </>
  )
}
