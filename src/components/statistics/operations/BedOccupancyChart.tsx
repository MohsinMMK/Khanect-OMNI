'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { generateOccupancyData } from '../mock-data'

export function BedOccupancyChart() {
  const data = useMemo(() => generateOccupancyData(), [])
  const [mounted, setMounted] = useState(false)
  // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration guard
  useEffect(() => setMounted(true), [])
  if (!mounted) return <Skeleton className="h-[300px] w-full rounded-2xl" />

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle>Bed Occupancy Rate</CardTitle>
        <CardDescription>Daily occupancy percentage over 14 days</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorBedOccupancy" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#9AAB63" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#9AAB63" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6B7280', fontSize: 12 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6B7280', fontSize: 12 }}
              domain={[0, 100]}
              unit="%"
            />
            <Tooltip
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <ReferenceLine y={90} stroke="#ef4444" strokeDasharray="5 5" label="Threshold" />
            <Area
              type="monotone"
              dataKey="occupancy"
              stroke="#9AAB63"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorBedOccupancy)"
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
