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
  { name: 'Emergency', value: 450, color: '#F5B8DB' },
  { name: 'Surgery', value: 300, color: '#F5D867' },
  { name: 'Pediatrics', value: 200, color: '#B6CAEB' },
  { name: 'General', value: 550, color: '#9AAB63' },
  { name: 'ICU', value: 150, color: '#1C1C1C' },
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
