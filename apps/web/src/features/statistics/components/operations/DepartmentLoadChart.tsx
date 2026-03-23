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
  Cell,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { generateDepartmentLoadData } from '../mock-data'
import { CHART_BORDER_RADIUS } from '@/lib/chart-utils'

function getCapacityColor(percentage: number) {
  if (percentage > 85) return 'var(--chart-1)'
  if (percentage >= 70) return 'var(--chart-2)'
  return 'var(--chart-4)'
}

export function DepartmentLoadChart() {
  const data = useMemo(() => {
    return generateDepartmentLoadData().map((d) => ({
      ...d,
      percentage: Math.round((d.current / d.capacity) * 100),
    }))
  }, [])
  const [mounted, setMounted] = useState(false)
  // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration guard
  useEffect(() => setMounted(true), [])
  if (!mounted) return <Skeleton className="h-[300px] w-full rounded-2xl" />

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle>Department Load</CardTitle>
        <CardDescription>Current capacity utilization by department</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveChartContainer>
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--chart-grid)" />
            <XAxis
              type="number"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
              domain={[0, 100]}
              unit="%"
            />
            <YAxis
              type="category"
              dataKey="department"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
              width={110}
            />
            <Tooltip
              contentStyle={{
                borderRadius: CHART_BORDER_RADIUS,
                border: 'none',
                boxShadow: '0 4px 6px -1px color-mix(in oklab, var(--foreground) 8%, transparent)',
              }}
              formatter={(value) => [`${value}%`, 'Load']}
            />
            <Bar dataKey="percentage" radius={[0, 4, 4, 0]} maxBarSize={24}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getCapacityColor(entry.percentage)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveChartContainer>
      </CardContent>
    </Card>
  )
}
