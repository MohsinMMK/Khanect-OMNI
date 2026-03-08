'use client'

import { Card, CardContent } from '@/components/ui/card'
import { ResponsiveChartContainer } from '@/components/ui/responsive-chart-container'
import { BarChart, Bar, XAxis } from 'recharts'
import { generatePatientFlowData } from '../mock-data'

const flowData = generatePatientFlowData()

const stats = [
  { value: '48', label: 'ADMISSIONS' },
  { value: '42', label: 'DISCHARGES' },
  { value: '6', label: 'TRANSFERS' },
]

export function PatientFlowCard() {
  return (
    <Card className="bg-accent-pink border-none h-full overflow-hidden relative rounded-2xl">
      <CardContent className="p-5 h-full flex flex-col">
        <h3 className="text-lg font-semibold text-foreground mb-4">Patient Flow:</h3>

        <div className="flex gap-6 mb-4">
          {stats.map((stat, idx) => (
            <div key={idx}>
              <p className="text-lg font-bold text-foreground">{stat.value}</p>
              <p className="text-[10px] text-foreground/60 uppercase tracking-wide">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="flex-1 min-h-[80px]">
          <ResponsiveChartContainer>
            <BarChart data={flowData} barGap={1}>
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 9, fill: 'var(--chart-axis)', opacity: 0.5 }}
              />
              <Bar dataKey="admissions" fill="var(--chart-series-5)" radius={[2, 2, 0, 0]} barSize={4} />
              <Bar dataKey="discharges" fill="var(--chart-series-5)" radius={[2, 2, 0, 0]} barSize={4} opacity={0.6} />
              <Bar dataKey="transfers" fill="var(--chart-series-5)" radius={[2, 2, 0, 0]} barSize={4} opacity={0.3} />
            </BarChart>
          </ResponsiveChartContainer>
        </div>

        {/* Decorative Heart Shape */}
        <div className="absolute right-4 top-4 opacity-60" style={{ color: 'var(--chart-series-2)' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </div>
      </CardContent>
    </Card>
  )
}
