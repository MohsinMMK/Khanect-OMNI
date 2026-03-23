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
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { generateDiagnosisData } from '../mock-data'
import { CHART_BORDER_RADIUS } from '@/lib/chart-utils'

export function DiagnosisTrendsChart() {
  const data = useMemo(() => generateDiagnosisData(), [])
  const [mounted, setMounted] = useState(false)
  // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration guard
  useEffect(() => setMounted(true), [])
  if (!mounted) return <Skeleton className="h-[300px] w-full rounded-2xl" />

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle>Top Diagnoses</CardTitle>
        <CardDescription>Most common diagnoses by patient count</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveChartContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--chart-axis)', fontSize: 10 }}
              dy={10}
              angle={-30}
              textAnchor="end"
              height={60}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: CHART_BORDER_RADIUS,
                border: 'none',
                boxShadow: '0 4px 6px -1px color-mix(in oklab, var(--foreground) 8%, transparent)',
              }}
            />
            <Bar
              dataKey="count"
              fill="var(--chart-3)"
              radius={[4, 4, 0, 0]}
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveChartContainer>
      </CardContent>
    </Card>
  )
}
