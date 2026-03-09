"use client"

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { FulfillmentSidebar } from "./FulfillmentSidebar"
import { CommandPalette } from "@/features/dashboard/components/CommandPalette"
import { CommandPaletteProvider } from "@/contexts/CommandPaletteContext"
import { Toaster } from "@/components/ui/sonner"
import { TopNavBar } from "./TopNavBar"

export function FulfillmentAppShell({ children }: { children: React.ReactNode }) {
  return (
    <CommandPaletteProvider>
      <SidebarProvider>
        <div className="flex min-h-svh w-full">
          <FulfillmentSidebar />
          <SidebarInset>
            <TopNavBar />
            <main className="flex-1 min-w-0 overflow-y-auto p-4">{children}</main>
          </SidebarInset>
        </div>
        <CommandPalette />
        <Toaster />
      </SidebarProvider>
    </CommandPaletteProvider>
  )
}
