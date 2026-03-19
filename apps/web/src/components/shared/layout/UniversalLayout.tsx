"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TopNavBar } from "./TopNavBar"
import { CommandPalette } from "@/features/dashboard/components/CommandPalette"
import { CommandPaletteProvider } from "@/contexts/CommandPaletteContext"
import { TenantProvider } from "@/features/auth/context/TenantContext"
import { Toaster } from "@/components/ui/sonner"
import { cn } from "@/lib/utils"

import { Sidebar as AdminSidebar } from "./Sidebar"
import { ProviderSidebar } from "./ProviderSidebar"
import { FacilitiesSidebar } from "./FacilitiesSidebar"
import { FulfillmentSidebar } from "./FulfillmentSidebar"

import { RightSidebarDrawer, RightSidebarDrawerProvider } from "./RightSidebarDrawer"

export type PersonaType = "admin" | "provider" | "facilities" | "fulfillment"

interface UniversalLayoutProps {
  children: ReactNode
  persona: PersonaType
}

export function UniversalLayout({ children, persona }: UniversalLayoutProps) {
  const pathname = usePathname()

  const SidebarComponent = {
    admin: AdminSidebar,
    provider: ProviderSidebar,
    facilities: FacilitiesSidebar,
    fulfillment: FulfillmentSidebar,
  }[persona]

  const showRightSidebarDrawer = persona === "admin" || persona === "provider"
  const isSchedulePage = pathname?.startsWith("/schedule") || pathname?.startsWith("/provider/schedule")

  return (
    <TenantProvider>
      <CommandPaletteProvider>
        <SidebarProvider>
          <div className="flex min-h-svh w-full">
            <SidebarComponent />
            <SidebarInset>
              <TopNavBar />
              <RightSidebarDrawerProvider>
                <div className="flex flex-1 min-w-0 overflow-hidden p-4 pr-16">
                  <main
                    className={cn(
                      "flex-1 min-w-0",
                      isSchedulePage ? "overflow-hidden" : "overflow-y-auto"
                    )}
                  >
                    <div className="p-0">{children}</div>
                  </main>
                  {showRightSidebarDrawer ? <RightSidebarDrawer persona={persona} /> : null}
                </div>
              </RightSidebarDrawerProvider>
            </SidebarInset>
          </div>
          <CommandPalette />
          <Toaster />
        </SidebarProvider>
      </CommandPaletteProvider>
    </TenantProvider>
  )
}
