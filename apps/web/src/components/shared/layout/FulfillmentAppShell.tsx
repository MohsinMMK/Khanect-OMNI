"use client"

import { usePathname } from "next/navigation"
import { TopNavBar } from "./TopNavBar"
import { FulfillmentSidebar } from "./FulfillmentSidebar"
import { CommandPalette } from "@/features/dashboard/components/CommandPalette"
import { CommandPaletteProvider } from "@/contexts/CommandPaletteContext"
import { Toaster } from "@/components/ui/sonner"

export function FulfillmentAppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isSchedulePage = pathname?.startsWith("/fulfillment/schedule")

  return (
    <CommandPaletteProvider>
      <div className="flex flex-col h-screen bg-background overflow-hidden">
        <TopNavBar />
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <FulfillmentSidebar />
          <main className={isSchedulePage ? "flex-1 min-w-0 overflow-y-auto" : "flex-1 min-w-0 overflow-y-auto app-layout-gap-left"}>
            {children}
          </main>
        </div>
        <CommandPalette />
        <Toaster />
      </div>
    </CommandPaletteProvider>
  )
}
