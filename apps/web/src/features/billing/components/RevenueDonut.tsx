'use client'

import { Card, CardContent } from '@/components/ui/card'
import { ResponsiveChartContainer } from '@/components/ui/responsive-chart-container'
import { PieChart, Pie, Cell } from 'recharts'
import { DollarSign } from '@/components/icons/phosphor'

const data = [
  { name: 'In clinic', value: 14568, fill: 'var(--chart-2)', bgClass: 'bg-chart-2' },
  { name: 'Telemedicine', value: 6234, fill: 'var(--chart-1)', bgClass: 'bg-chart-1' },
  { name: 'Insurance', value: 3786, fill: 'var(--chart-3)', bgClass: 'bg-chart-3' },
]

export function RevenueDonut() {
  return (
    <Card className="rounded-2xl border-none bg-card">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-foreground">Total revenue</h3>
          <span className="text-xs text-foreground/50 bg-muted/60 px-3 py-1 rounded-full">This week</span>
        </div>
        <div className="relative w-full max-w-[200px] h-[200px] mx-auto">
          <ResponsiveChartContainer>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius="60%"
                outerRadius="85%"
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {data.map((segment, index) => (
                  <Cell key={index} fill={segment.fill} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveChartContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <DollarSign className="w-4 h-4 text-foreground/40 mb-1" />
            <span className="text-2xl font-bold text-foreground">23,4k</span>
          </div>
        </div>
        <div className="flex justify-center gap-4 mt-3">
          {data.map((item, i) => (
            <div key={i} className="flex items-center gap-1">
              <div className={`w-2.5 h-2.5 rounded-full ${item.bgClass}`} />
              <span className="text-xs text-foreground/60">{item.name}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
