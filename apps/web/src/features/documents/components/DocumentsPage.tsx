'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import {
  Search,
  Upload,
  FileText,
  File,
  FileSpreadsheet,
  Download,
  Eye,
} from '@/components/icons/phosphor'

const documents = [
  { name: 'Patient Admission Form', type: 'Forms', size: '245 KB', author: 'Dr. Sarah Mitchell', date: 'Feb 8, 2026', Icon: FileText },
  { name: 'Monthly Revenue Report', type: 'Reports', size: '1.2 MB', author: 'Admin Team', date: 'Feb 7, 2026', Icon: FileSpreadsheet },
  { name: 'Privacy Policy v3.2', type: 'Policies', size: '89 KB', author: 'Legal Dept', date: 'Feb 5, 2026', Icon: File },
  { name: 'Discharge Summary Template', type: 'Templates', size: '156 KB', author: 'Dr. James Wilson', date: 'Feb 4, 2026', Icon: FileText },
  { name: 'Lab Results Protocol', type: 'Policies', size: '312 KB', author: 'Lab Director', date: 'Feb 3, 2026', Icon: File },
  { name: 'Quarterly Performance', type: 'Reports', size: '2.1 MB', author: 'HR Department', date: 'Feb 2, 2026', Icon: FileSpreadsheet },
  { name: 'Consent Form Template', type: 'Templates', size: '78 KB', author: 'Legal Dept', date: 'Feb 1, 2026', Icon: FileText },
  { name: 'Inventory Audit Report', type: 'Reports', size: '890 KB', author: 'Supply Chain', date: 'Jan 30, 2026', Icon: FileSpreadsheet },
  { name: 'Emergency Procedures', type: 'Policies', size: '445 KB', author: 'Safety Officer', date: 'Jan 28, 2026', Icon: File },
]

const filters = ['All', 'Reports', 'Forms', 'Policies', 'Templates']

const typeColors: Record<string, { bg: string; text: string }> = {
  Reports: { bg: 'bg-accent-yellow/20', text: 'text-accent-yellow' },
  Forms: { bg: 'bg-accent-pink/20', text: 'text-accent-pink' },
  Policies: { bg: 'bg-accent-sage/20', text: 'text-accent-sage' },
  Templates: { bg: 'bg-accent-green/20', text: 'text-accent-green' },
}

export function DocumentsPage() {
  const [activeFilter, setActiveFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')

  const filtered = documents.filter((doc) => {
    const matchesFilter = activeFilter === 'All' || doc.type === activeFilter
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesFilter && matchesSearch
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Documents Base</h1>
          <p className="text-sm text-muted-foreground">Manage and organize hospital documents</p>
        </div>
        <button type="button" className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium flex items-center gap-2">
          <Upload className="w-4 h-4" />
          Upload
        </button>
      </div>

      {/* Search + Filter */}
      <div className="space-y-3">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search documents..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          {filters.map((filter) => (
            <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={cn(
                  'rounded-full px-4 py-2 text-sm transition-colors',
                  activeFilter === filter
                  ? 'bg-secondary text-secondary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
                )}
              >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((doc) => {
          const colors = typeColors[doc.type]
          return (
            <Card key={doc.name} className="rounded-2xl p-4 group relative">
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', colors.bg)}>
                <doc.Icon className={cn('w-5 h-5', colors.text)} />
              </div>
              <h3 className="text-sm font-semibold mt-3">{doc.name}</h3>
              <span className={cn('inline-block text-xs rounded-full px-2 py-1 mt-1', colors.bg, colors.text)}>
                {doc.type}
              </span>
              <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
                <span>{doc.author}</span>
                <span>{doc.date}</span>
                <span>{doc.size}</span>
              </div>
              {/* Hover actions */}
              <div className="absolute top-4 right-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                <button type="button" className="p-2 rounded-lg hover:bg-muted">
                  <Download className="w-4 h-4 text-muted-foreground" />
                </button>
                <button type="button" className="p-2 rounded-lg hover:bg-muted">
                  <Eye className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
