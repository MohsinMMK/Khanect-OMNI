
"use client"

import { FulfillmentSidebar } from "./FulfillmentSidebar"
import { CommandPalette } from "@/features/dashboard/components/CommandPalette"
import { Toaster } from "@/components/ui/sonner"

export function FulfillmentAppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-cream">
      <FulfillmentSidebar />
      <main className="flex-1 pl-[208px]">
        {children}
      </main>
      <CommandPalette />
      <Toaster />
    </div>
  )
}
