"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function DateRangeFilter() {
  return (
    <div className="flex items-center gap-2">
      <Select defaultValue="30d">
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
    </div>
  )
}
