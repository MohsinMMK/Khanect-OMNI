'use client'

import { useState } from 'react'
import { Search, User, Bell, Settings } from 'lucide-react'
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
    <div className="flex items-center justify-between gap-6 mb-6">
      {/* Search Section */}
      <div className="flex items-center gap-4 flex-1">
        {/* Search Input */}
        <div className="flex items-center gap-2 bg-white rounded-lg px-4 py-2.5 shadow-sm border border-border min-w-[280px]">
          <Search className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">In:</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/60"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                activeTab === tab.id
                  ? 'bg-accent-pink text-foreground'
                  : 'text-muted-foreground hover:bg-cream-dark hover:text-foreground'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Right Icons */}
      <div className="flex items-center gap-2">
        <button className="p-2.5 rounded-lg hover:bg-cream-dark transition-colors">
          <User className="h-5 w-5 text-muted-foreground" />
        </button>
        <button className="p-2.5 rounded-lg hover:bg-cream-dark transition-colors relative">
          <Bell className="h-5 w-5 text-muted-foreground" />
          <span className="absolute top-2 right-2 h-2 w-2 bg-accent-pink rounded-full" />
        </button>
        <button className="p-2.5 rounded-lg hover:bg-cream-dark transition-colors">
          <Settings className="h-5 w-5 text-muted-foreground" />
        </button>
      </div>
    </div>
  )
}
