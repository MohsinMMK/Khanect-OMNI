"use client"

import React from "react"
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
      <div className="flex flex-col h-screen bg-background overflow-hidden">
        <TopNavBar />
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <FacilitiesSidebar className="hidden md:flex" />
          {/* Main Content Area */}
          <main className="flex-1 min-w-0 overflow-x-hidden overflow-y-auto">
            <div className="h-full px-4 py-6 md:px-8 md:py-8 max-w-5xl mx-auto">
              {children}
            </div>
          </main>
        </div>
        <CommandPalette />
      </div>
    </CommandPaletteProvider>
  )
}
