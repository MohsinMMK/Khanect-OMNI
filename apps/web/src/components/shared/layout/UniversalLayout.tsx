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

// Sidebar imports
import { Sidebar as AdminSidebar } from "./Sidebar"
import { ProviderSidebar } from "./ProviderSidebar"
import { FacilitiesSidebar } from "./FacilitiesSidebar"
import { FulfillmentSidebar } from "./FulfillmentSidebar"

// Right sidebar imports
import { RightSidebar } from "@/features/dashboard/components/RightSidebar"
import { ProviderRightSidebar } from "@/features/provider/components/ProviderRightSidebar"

export type PersonaType = "admin" | "provider" | "facilities" | "fulfillment"

interface UniversalLayoutProps {
  children: ReactNode
  persona: PersonaType
}

/**
 * UniversalLayout - Single source of truth for all persona layouts
 * 
 * Enforces consistent:
 * - 16px (p-4) padding on main content
 * - Layout structure (sidebar + main + optional right sidebar)
 * - Scroll behavior
 * - Command palette and toast providers
 * 
 * @example
 * // Admin layout
 * <UniversalLayout persona="admin">{children}</UniversalLayout>
 * 
 * // Provider layout  
 * <UniversalLayout persona="provider">{children}</UniversalLayout>
 */
export function UniversalLayout({ children, persona }: UniversalLayoutProps) {
  const pathname = usePathname()

  // Sidebar selection
  const SidebarComponent = {
    admin: AdminSidebar,
    provider: ProviderSidebar,
    facilities: FacilitiesSidebar,
    fulfillment: FulfillmentSidebar,
  }[persona]

  // Right sidebar visibility logic per persona
  const shouldShowRightSidebar = (() => {
    switch (persona) {
      case "admin":
        return (
          !pathname?.startsWith("/patients") &&
          !pathname?.startsWith("/schedule") &&
          !pathname?.startsWith("/statistics") &&
          !pathname?.startsWith("/settings") &&
          !pathname?.startsWith("/documents") &&
          !pathname?.startsWith("/billing")
        )
      case "provider":
        return (
          !pathname?.startsWith("/provider/schedule") &&
          !pathname?.startsWith("/provider/patients")
        )
      case "facilities":
      case "fulfillment":
        return false
      default:
        return false
    }
  })()

  // Right sidebar component per persona
  const RightSidebarComponent = (() => {
    switch (persona) {
      case "admin":
        return RightSidebar
      case "provider":
        return ProviderRightSidebar
      default:
        return null
    }
  })()

  // Scroll behavior per persona/page
  const isSchedulePage = pathname?.startsWith("/schedule") || pathname?.startsWith("/provider/schedule")

  return (
    <TenantProvider>
      <CommandPaletteProvider>
        <SidebarProvider>
          <div className="flex min-h-svh w-full">
            <SidebarComponent />
            <SidebarInset>
              <TopNavBar />
              {/* 
                LAYOUT SPACING: 16px (p-4) 
                This is the single source of truth for content padding.
                All personas must use this value for consistency.
                
                See: docs/reference/02-spacing-and-layout/README.md
              */}
              <div className="flex flex-1 min-w-0 overflow-hidden p-4">
                <main
                  className={cn(
                    "flex-1 min-w-0",
                    isSchedulePage ? "overflow-hidden" : "overflow-y-auto"
                  )}
                >
                  <div className="p-0">{children}</div>
                </main>
                {shouldShowRightSidebar && RightSidebarComponent && (
                  <RightSidebarComponent />
                )}
              </div>
            </SidebarInset>
          </div>
          <CommandPalette />
          <Toaster />
        </SidebarProvider>
      </CommandPaletteProvider>
    </TenantProvider>
  )
}
