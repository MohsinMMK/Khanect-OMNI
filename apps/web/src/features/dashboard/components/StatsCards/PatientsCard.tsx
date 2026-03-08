'use client'

import { Card, CardContent } from '@/components/ui/card'
import { ResponsiveChartContainer } from '@/components/ui/responsive-chart-container'
import { BarChart, Bar, XAxis } from 'recharts'

const chartData = [
  { time: '07:30', v1: 30, v2: 45, v3: 20 },
  { time: '08:00', v1: 40, v2: 55, v3: 25 },
  { time: '08:30', v1: 35, v2: 50, v3: 30 },
  { time: '09:00', v1: 45, v2: 60, v3: 35 },
  { time: '09:30', v1: 50, v2: 65, v3: 40 },
  { time: '10:00', v1: 55, v2: 70, v3: 45 },
  { time: '10:30', v1: 60, v2: 75, v3: 50 },
  { time: '11:00', v1: 65, v2: 80, v3: 55 },
  { time: '11:30', v1: 70, v2: 85, v3: 60 },
  { time: '12:00', v1: 75, v2: 90, v3: 65 },
]

const ageGroups = [
  { count: 14, label: '22-32 Y.O' },
  { count: 5, label: '32-45 Y.O' },
  { count: 2, label: '45+ Y.O' },
]

export function PatientsCard() {
  return (
    <Card className="bg-card border border-border h-full overflow-hidden relative">
      <CardContent className="p-5 h-full flex flex-col">
        <h3 className="text-lg font-semibold text-foreground mb-4">Patients:</h3>

        {/* Age Group Stats */}
        <div className="flex gap-6 mb-4">
          {ageGroups.map((group, idx) => (
            <div key={idx}>
              <p className="text-lg font-bold text-foreground">
                {group.count} <span className="font-normal text-sm">pers</span>
              </p>
              <p className="text-xs text-foreground/60">{group.label}</p>
            </div>
          ))}
        </div>

        {/* Bar Chart */}
        <div className="flex-1 min-h-[80px]">
          <ResponsiveChartContainer>
            <BarChart data={chartData} barGap={1}>
              <XAxis
                dataKey="time"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 9, fill: 'var(--muted-foreground)' }}
                interval="preserveStartEnd"
              />
              <Bar dataKey="v1" fill="var(--foreground)" radius={[2, 2, 0, 0]} barSize={4} />
              <Bar dataKey="v2" fill="var(--foreground)" radius={[2, 2, 0, 0]} barSize={4} />
              <Bar dataKey="v3" fill="var(--foreground)" radius={[2, 2, 0, 0]} barSize={4} />
            </BarChart>
          </ResponsiveChartContainer>
        </div>

        {/* Decorative Shape */}
        <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-accent opacity-60" />
        <div className="absolute -right-2 top-4 w-16 h-16 rounded-full bg-accent opacity-40" />
      </CardContent>
    </Card>
  )
}
