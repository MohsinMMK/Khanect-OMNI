'use client'

import { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { CommandPalette } from '@/components/dashboard/CommandPalette'

interface AppShellProps {
  children: ReactNode
  rightSidebar?: ReactNode
}

export function AppShell({ children, rightSidebar }: AppShellProps) {
  return (
    <div className="min-h-screen bg-cream">
      <Sidebar />
      <div className="ml-60 min-h-screen flex">
        <main className="flex-1 min-h-screen">
          <div className="p-8">
            {children}
          </div>
        </main>
        {rightSidebar}
      </div>
      <CommandPalette />
    </div>
  )
}
