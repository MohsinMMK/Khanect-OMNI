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
    <div className="flex items-center justify-between gap-6">
      {/* Search Section */}
      <div className="flex items-center gap-3 flex-1">
        {/* Search Input - Minimal */}
        <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-zinc-200 min-w-[260px] focus-within:border-zinc-300 transition-colors">
          <Search className="h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-zinc-400 text-zinc-700"
          />
        </div>

        {/* Filter Tabs - Minimal */}
        <div className="flex items-center gap-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-sm transition-colors',
                activeTab === tab.id
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:bg-zinc-100'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Right Icons - Minimal */}
      <div className="flex items-center gap-1">
        <button className="p-2 rounded-lg hover:bg-zinc-100 transition-colors">
          <User className="h-5 w-5 text-zinc-500" />
        </button>
        <button className="p-2 rounded-lg hover:bg-zinc-100 transition-colors relative">
          <Bell className="h-5 w-5 text-zinc-500" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-zinc-400 rounded-full" />
        </button>
        <button className="p-2 rounded-lg hover:bg-zinc-100 transition-colors">
          <Settings className="h-5 w-5 text-zinc-500" />
        </button>
      </div>
    </div>
  )
}
