'use client'

import { ReactNode, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Sidebar } from './Sidebar'
import { CommandPalette } from '@/components/dashboard/CommandPalette'
import { TopHeader } from '@/components/dashboard/TopHeader'
import { RightSidebar } from '@/components/dashboard/RightSidebar'
import { cn } from '@/lib/utils'

interface AppShellProps {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const pathname = usePathname()
  
  // Hide RightSidebar on patient detail pages and schedule page
  const shouldShowRightSidebar = !pathname?.startsWith('/patients/') && !pathname?.startsWith('/schedule') && !pathname?.startsWith('/settings') && !pathname?.startsWith('/documents') && !pathname?.startsWith('/billing')

  return (
    <div className="h-screen bg-background overflow-hidden">
      <Sidebar 
        collapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />
      <div 
        className={cn(
          "h-screen flex flex-col transition-all duration-300 ease-in-out",
          sidebarCollapsed ? "ml-24" : "ml-[272px]"
        )}
      >
        {/* TopHeader - full width */}
        <div className="pl-8 pr-6 pt-6 shrink-0">
          <TopHeader />
        </div>

        {/* Main content + Right sidebar */}
        <div className="flex flex-1 min-h-0">
          <main className="flex-1 min-w-0 overflow-y-auto">
            <div className={cn("p-8 pt-0", shouldShowRightSidebar ? "pr-6" : "pr-8")}>
              {children}
            </div>
          </main>
          {shouldShowRightSidebar && <RightSidebar />}
        </div>
      </div>
      <CommandPalette />
    </div>
  )
}
