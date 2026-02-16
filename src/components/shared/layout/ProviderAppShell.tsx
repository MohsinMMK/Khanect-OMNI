'use client'

import { ReactNode } from 'react'
import { ProviderSidebar } from './ProviderSidebar'
import { CommandPalette } from '@/features/dashboard/components/CommandPalette'

interface ProviderAppShellProps {
  children: ReactNode
}

export function ProviderAppShell({ children }: ProviderAppShellProps) {
  return (
    <div className="min-h-screen bg-cream">
      <ProviderSidebar />
      <main className="ml-52 min-h-screen">
        <div className="p-6">
          {children}
        </div>
      </main>
      <CommandPalette />
    </div>
  )
}
