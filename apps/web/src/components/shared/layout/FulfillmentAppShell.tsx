"use client"

import { TopNavBar } from "./TopNavBar"
import { FulfillmentSidebar } from "./FulfillmentSidebar"
import { CommandPalette } from "@/features/dashboard/components/CommandPalette"
import { CommandPaletteProvider } from "@/contexts/CommandPaletteContext"
import { Toaster } from "@/components/ui/sonner"

export function FulfillmentAppShell({ children }: { children: React.ReactNode }) {
  return (
    <CommandPaletteProvider>
      <div className="flex flex-col h-screen bg-background overflow-hidden">
        <TopNavBar />
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <FulfillmentSidebar />
          <main className="flex-1 min-w-0 overflow-y-auto">
            {children}
          </main>
        </div>
        <CommandPalette />
        <Toaster />
      </div>
    </CommandPaletteProvider>
  )
}
