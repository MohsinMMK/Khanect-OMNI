"use client"

import React from "react"
import { FacilitiesSidebar } from "./FacilitiesSidebar"

interface FacilitiesAppShellProps {
  children: React.ReactNode
}

export function FacilitiesAppShell({ children }: FacilitiesAppShellProps) {
  return (
    <div className="flex min-h-screen bg-[#F9F5ED]">
      {/* Sidebar - Always visible on desktop, hidden on mobile (need to implement mobile menu later) */}
      <aside className="hidden md:block w-[240px] shrink-0 border-r border-neutral-200">
        <FacilitiesSidebar className="fixed left-0 top-0 bottom-0" />
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-x-hidden min-h-screen">
        <div className="h-full px-4 py-6 md:px-8 md:py-8 max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
