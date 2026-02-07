'use client'

import { CalendarIcon } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DepartmentFilter } from './DepartmentFilter'
import { ExportToolsEnhanced } from './ExportToolsEnhanced'

interface StatisticsHeaderProps {
  dateRange: string
  onDateRangeChange: (value: string) => void
  department: string
  onDepartmentChange: (value: string) => void
}

export function StatisticsHeader({
  dateRange,
  onDateRangeChange,
  department,
  onDepartmentChange,
}: StatisticsHeaderProps) {
  return (
    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
          Statistics & Reports
        </h1>
        <p className="text-neutral-500">
          Comprehensive hospital performance analytics
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <DepartmentFilter value={department} onChange={onDepartmentChange} />
        <div className="h-6 w-px bg-neutral-300 mx-2 hidden sm:block" />
        <Select value={dateRange} onValueChange={onDateRangeChange}>
          <SelectTrigger className="w-[180px] bg-white">
            <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />
            <SelectValue placeholder="Select range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Last 7 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="90d">Last 3 months</SelectItem>
            <SelectItem value="ytd">Year to date</SelectItem>
            <SelectItem value="custom">Custom range...</SelectItem>
          </SelectContent>
        </Select>
        <ExportToolsEnhanced />
      </div>
    </header>
  )
}
