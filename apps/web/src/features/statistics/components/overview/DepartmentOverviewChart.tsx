'use client'

import { useState, useEffect } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

const DEPARTMENT_DATA = [
  { name: 'Emergency', value: 450, color: 'var(--chart-series-1)' },
  { name: 'Surgery', value: 300, color: 'var(--chart-series-2)' },
  { name: 'Pediatrics', value: 200, color: 'var(--chart-series-3)' },
  { name: 'General', value: 550, color: 'var(--chart-series-4)' },
  { name: 'ICU', value: 150, color: 'var(--chart-series-5)' },
]

export function DepartmentOverviewChart() {
  const [mounted, setMounted] = useState(false)
  // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration guard
  useEffect(() => setMounted(true), [])
  if (!mounted) return <Skeleton className="h-[300px] w-full rounded-2xl" />

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle>Department Distribution</CardTitle>
        <CardDescription>Patient volume by department</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={DEPARTMENT_DATA}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {DEPARTMENT_DATA.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend verticalAlign="bottom" height={36} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
