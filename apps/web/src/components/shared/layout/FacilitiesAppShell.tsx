"use client"

import React from "react"
import { usePathname } from "next/navigation"
import { TopNavBar } from "./TopNavBar"
import { FacilitiesSidebar } from "./FacilitiesSidebar"
import { CommandPaletteProvider } from "@/contexts/CommandPaletteContext"
import { CommandPalette } from "@/features/dashboard/components/CommandPalette"

interface FacilitiesAppShellProps {
  children: React.ReactNode
}

export function FacilitiesAppShell({ children }: FacilitiesAppShellProps) {
  const pathname = usePathname()
  const isSchedulePage = pathname?.startsWith("/facilities/schedule")

  return (
    <CommandPaletteProvider>
      <div className="flex flex-col h-screen bg-background overflow-hidden">
        <TopNavBar />
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <FacilitiesSidebar className="hidden md:flex" />
          {/* Main Content Area */}
          <main className={isSchedulePage ? "flex-1 min-w-0 overflow-x-hidden overflow-y-auto" : "flex-1 min-w-0 overflow-x-hidden overflow-y-auto app-layout-gap-left-md"}>
            <div className="h-full">
              {children}
            </div>
          </main>
        </div>
        <CommandPalette />
      </div>
    </CommandPaletteProvider>
  )
}
