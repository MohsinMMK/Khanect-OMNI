"use client"

import React from "react"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TopNavBar } from "./TopNavBar"
import { FacilitiesSidebar } from "./FacilitiesSidebar"
import { CommandPaletteProvider } from "@/contexts/CommandPaletteContext"
import { CommandPalette } from "@/features/dashboard/components/CommandPalette"

interface FacilitiesAppShellProps {
  children: React.ReactNode
}

export function FacilitiesAppShell({ children }: FacilitiesAppShellProps) {
  return (
    <CommandPaletteProvider>
      <SidebarProvider>
        <div className="flex min-h-svh w-full">
          <FacilitiesSidebar />
          <SidebarInset>
            <TopNavBar />
            <main className="flex-1 min-w-0 overflow-x-hidden overflow-y-auto p-4">
              <div className="h-full">{children}</div>
            </main>
          </SidebarInset>
        </div>
        <CommandPalette />
      </SidebarProvider>
    </CommandPaletteProvider>
  )
}
