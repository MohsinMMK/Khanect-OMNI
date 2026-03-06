'use client'

import { useState } from 'react'
import { Search, User, Bell, Settings } from '@/components/icons/phosphor'
import { cn } from '@/lib/utils'

const filterTabs = [
  { id: 'patients', label: 'Patients' },
  { id: 'education', label: 'Education' },
  { id: 'prescriptions', label: 'Prescriptions' },
  { id: 'results', label: 'Test results' },
]

export function TopHeader() {
  const [activeTab, setActiveTab] = useState('patients')
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="flex items-center justify-between gap-6">
      {/* Search Section */}
      <div className="flex items-center gap-3 flex-1">
        {/* Search Input - Minimal */}
        <div className="flex items-center gap-2 bg-card rounded-lg px-3 py-2 border border-border min-w-[260px] focus-within:border-ring transition-colors">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground text-foreground"
          />
        </div>

        {/* Filter Tabs - Minimal */}
        <div className="flex items-center gap-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-sm transition-colors',
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Right Icons - Minimal */}
      <div className="flex items-center gap-1">
        <button type="button" className="p-2 rounded-lg hover:bg-muted transition-colors">
          <User className="h-5 w-5 text-muted-foreground" />
        </button>
        <button type="button" className="p-2 rounded-lg hover:bg-muted transition-colors relative">
          <Bell className="h-5 w-5 text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-muted-foreground rounded-full" />
        </button>
        <button type="button" className="p-2 rounded-lg hover:bg-muted transition-colors">
          <Settings className="h-5 w-5 text-muted-foreground" />
        </button>
      </div>
    </div>
  )
}
