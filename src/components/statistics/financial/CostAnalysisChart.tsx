'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { generateCostData } from '../mock-data'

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
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6B7280', fontSize: 12 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6B7280', fontSize: 12 }}
              tickFormatter={(value) => `$${value / 1000}k`}
            />
            <Tooltip
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              formatter={(value) => [`$${(Number(value) / 1000).toFixed(0)}k`, undefined]}
            />
            <Legend verticalAlign="top" align="right" />
            <Bar dataKey="staff" name="Staff" stackId="a" fill="#8EABC8" radius={[0, 0, 0, 0]} maxBarSize={40} />
            <Bar dataKey="supplies" name="Supplies" stackId="a" fill="#5E83AE" radius={[0, 0, 0, 0]} maxBarSize={40} />
            <Bar dataKey="equipment" name="Equipment" stackId="a" fill="#E3ECF4" radius={[0, 0, 0, 0]} maxBarSize={40} />
            <Bar dataKey="overhead" name="Overhead" stackId="a" fill="#B7CBDF" radius={[4, 4, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
