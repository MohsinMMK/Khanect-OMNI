'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { Sidebar } from './Sidebar'
import { TopNavBar } from './TopNavBar'
import { CommandPalette } from '@/features/dashboard/components/CommandPalette'
import { CommandPaletteProvider } from '@/contexts/CommandPaletteContext'
import { RightSidebar } from '@/features/dashboard/components/RightSidebar'
import { cn } from '@/lib/utils'

interface AppShellProps {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname()
  const isStatisticsPage = pathname?.startsWith('/statistics')

  // Hide RightSidebar on pages with full-width primary content
  const shouldShowRightSidebar = !pathname?.startsWith('/patients') && !pathname?.startsWith('/schedule') && !isStatisticsPage && !pathname?.startsWith('/settings') && !pathname?.startsWith('/documents') && !pathname?.startsWith('/billing')
  const isSchedulePage = pathname?.startsWith('/schedule')

  return (
    <CommandPaletteProvider>
      <SidebarProvider>
        <div className="flex min-h-svh w-full">
          <Sidebar />
          <SidebarInset>
            <TopNavBar />
            {/* Main content + Right sidebar */}
            <div
              className={cn(
                "flex flex-1 min-w-0 overflow-hidden",
                !isSchedulePage && !isStatisticsPage && "app-layout-gap-left"
              )}
            >
              <main className={cn("flex-1 min-w-0", isSchedulePage ? "overflow-hidden" : "overflow-y-auto")}>
                <div className={cn("p-0", !isSchedulePage && !isStatisticsPage && !shouldShowRightSidebar && "app-layout-gap-right")}>
                  {children}
                </div>
              </main>
              {shouldShowRightSidebar && <RightSidebar />}
            </div>
          </SidebarInset>
        </div>
        <CommandPalette />
      </SidebarProvider>
    </CommandPaletteProvider>
  )
}
