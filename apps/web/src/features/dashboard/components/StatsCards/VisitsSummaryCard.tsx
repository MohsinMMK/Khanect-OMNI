'use client'

import { Card, CardContent } from '@/components/ui/card'
import { ResponsiveChartContainer } from '@/components/ui/responsive-chart-container'
import { LineChart, Line, XAxis, ReferenceDot } from 'recharts'

const visitData = [
  { time: '10:30', visits: 20 },
  { time: '11:00', visits: 25 },
  { time: '11:30', visits: 22 },
  { time: '12:00', visits: 35 },
  { time: '12:30', visits: 30 },
  { time: '13:00', visits: 28 },
  { time: '13:30', visits: 32 },
]

const stats = [
  { value: '24 min', label: 'AVERAGE' },
  { value: '15 min', label: 'MINIMUM' },
  { value: '01:30 h', label: 'MAXIMUM' },
]

export function VisitsSummaryCard() {
  return (
    <Card className="bg-card border border-border h-full overflow-hidden relative">
      <CardContent className="p-5 h-full flex flex-col">
        <h3 className="text-lg font-semibold text-foreground mb-4">Visits summary:</h3>

        {/* Time Stats */}
        <div className="flex gap-6 mb-4">
          {stats.map((stat, idx) => (
            <div key={idx}>
              <p className="text-lg font-bold text-foreground">{stat.value}</p>
              <p className="text-[10px] text-foreground/60 uppercase tracking-wide">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Line Chart */}
        <div className="flex-1 min-h-[80px]">
          <ResponsiveChartContainer>
            <LineChart data={visitData}>
              <XAxis
                dataKey="time"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 9, fill: 'var(--muted-foreground)' }}
              />
              <Line
                type="monotone"
                dataKey="visits"
                stroke="var(--foreground)"
                strokeWidth={2}
                dot={false}
              />
              <ReferenceDot x="12:00" y={35} r={6} fill="var(--foreground)" stroke="none" />
            </LineChart>
          </ResponsiveChartContainer>
        </div>

        {/* Decorative Heart Shape */}
        <div className="absolute right-4 top-4 text-muted opacity-60">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </div>
      </CardContent>
    </Card>
  )
}
