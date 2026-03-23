'use client'

import { useState, useEffect, useMemo } from 'react'
import { ResponsiveChartContainer } from '@/components/ui/responsive-chart-container'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { generateCostData } from '../mock-data'
import { CHART_BORDER_RADIUS } from '@/lib/chart-utils'

export function CostAnalysisChart() {
  const data = useMemo(() => generateCostData(), [])
  const [mounted, setMounted] = useState(false)
  // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration guard
  useEffect(() => setMounted(true), [])
  if (!mounted) return <Skeleton className="h-[300px] w-full rounded-2xl" />

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle>Cost Breakdown</CardTitle>
        <CardDescription>Monthly cost distribution by category</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveChartContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
              tickFormatter={(value) => `$${value / 1000}k`}
            />
            <Tooltip
              contentStyle={{
                borderRadius: CHART_BORDER_RADIUS,
                border: 'none',
                boxShadow: '0 4px 6px -1px color-mix(in oklab, var(--foreground) 8%, transparent)',
              }}
              formatter={(value) => [`$${(Number(value) / 1000).toFixed(0)}k`, undefined]}
            />
            <Legend verticalAlign="top" align="right" />
            <Bar dataKey="staff" name="Staff" stackId="a" fill="var(--chart-1)" radius={[0, 0, 0, 0]} maxBarSize={40} />
            <Bar dataKey="supplies" name="Supplies" stackId="a" fill="var(--chart-2)" radius={[0, 0, 0, 0]} maxBarSize={40} />
            <Bar dataKey="equipment" name="Equipment" stackId="a" fill="var(--chart-3)" radius={[0, 0, 0, 0]} maxBarSize={40} />
            <Bar dataKey="overhead" name="Overhead" stackId="a" fill="var(--chart-4)" radius={[4, 4, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ResponsiveChartContainer>
      </CardContent>
    </Card>
  )
}
