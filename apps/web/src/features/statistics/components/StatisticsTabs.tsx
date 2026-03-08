'use client'

import { cn } from '@/lib/utils'
import type { StatisticsTabKey } from '../lib/statistics-route-state'

const tabs = [
  { key: 'overview', label: 'Overview' },
  { key: 'operations', label: 'Operations' },
  { key: 'financial', label: 'Financial' },
  { key: 'clinical', label: 'Clinical' },
] as const

interface StatisticsTabsProps {
  activeTab: StatisticsTabKey
  onTabChange: (tab: StatisticsTabKey) => void
}

export function StatisticsTabs({ activeTab, onTabChange }: StatisticsTabsProps) {
  return (
    <div className="flex flex-row gap-1">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onTabChange(tab.key)}
          className={cn(
            'px-4 py-2 text-sm font-medium transition-colors',
            activeTab === tab.key
              ? 'border-b-2 border-accent-pink text-foreground'
              : 'text-foreground/60 hover:text-foreground'
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
