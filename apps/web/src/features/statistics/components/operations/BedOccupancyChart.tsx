'use client'

import { useState, useEffect, useMemo } from 'react'
import { ResponsiveChartContainer } from '@/components/ui/responsive-chart-container'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { generateOccupancyData } from '../mock-data'
import { CHART_BORDER_RADIUS } from '@/lib/chart-utils'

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
        <ResponsiveChartContainer>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorBedOccupancy" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--chart-4)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--chart-4)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
              domain={[0, 100]}
              unit="%"
            />
            <Tooltip
              contentStyle={{
                borderRadius: CHART_BORDER_RADIUS,
                border: 'none',
                boxShadow: '0 4px 6px -1px color-mix(in oklab, var(--foreground) 8%, transparent)',
              }}
            />
            <ReferenceLine y={90} stroke="var(--chart-destructive)" strokeDasharray="5 5" label="Threshold" />
            <Area
              type="monotone"
              dataKey="occupancy"
              stroke="var(--chart-4)"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorBedOccupancy)"
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveChartContainer>
      </CardContent>
    </Card>
  )
}
