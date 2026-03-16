"use client"

import { useState } from "react"
import { SidebarSimple } from "@/components/icons/phosphor"
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { RightSidebar } from "@/features/dashboard/components/RightSidebar"
import { ProviderRightSidebar } from "@/features/provider/components/ProviderRightSidebar"

export type PersonaType = "admin" | "provider" | "facilities" | "fulfillment"

interface RightSidebarDrawerProps {
  persona: PersonaType
}

export function RightSidebarDrawer({ persona }: RightSidebarDrawerProps) {
  const [open, setOpen] = useState(false)

  const SidebarComponent = persona === "admin" ? RightSidebar : ProviderRightSidebar

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      {/* Trigger - slim vertical bar on right edge */}
      <SheetTrigger
        className={cn(
          "fixed right-0 top-1/2 -translate-y-1/2 z-40",
          "flex flex-col items-center justify-center",
          "w-8 h-24 rounded-l-lg border border-r-0",
          "bg-background hover:bg-muted transition-colors",
          "shadow-sm"
        )}
        title="Open sidebar"
      >
        <SidebarSimple className="h-4 w-4 text-muted-foreground" />
      </SheetTrigger>

      {/* Drawer content */}
      <SheetContent side="right" className="w-fit p-0 sm:max-w-md">
        <SheetHeader className="sr-only">
          <SheetTitle>Calendar &amp; Schedule</SheetTitle>
        </SheetHeader>
        <div className="h-full">
          <SidebarComponent />
        </div>
      </SheetContent>
    </Sheet>
  )
}
