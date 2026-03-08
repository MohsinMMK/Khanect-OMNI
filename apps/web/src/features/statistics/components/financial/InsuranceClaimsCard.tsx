'use client'

import { Card, CardContent } from '@/components/ui/card'
import { ResponsiveChartContainer } from '@/components/ui/responsive-chart-container'
import { PieChart, Pie, Cell } from 'recharts'
import { generateInsuranceData } from '../mock-data'

const insuranceData = generateInsuranceData()

export function InsuranceClaimsCard() {
  return (
    <Card className="bg-accent-sage border-none h-full overflow-hidden relative rounded-2xl">
      <CardContent className="p-5 h-full flex flex-col">
        <h3 className="text-lg font-semibold text-foreground mb-4">Insurance Claims:</h3>

        <div className="flex items-center gap-4 flex-1">
          {/* Small donut chart */}
          <div className="w-24 h-24">
            <ResponsiveChartContainer>
              <PieChart>
                <Pie
                  data={insuranceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={30}
                  outerRadius={45}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {insuranceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveChartContainer>
          </div>

          {/* Legend */}
          <div className="flex flex-col gap-2">
            {insuranceData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-xs text-foreground/70">{item.name}</span>
                <span className="text-xs font-bold text-foreground">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Decorative Circles */}
        <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-accent opacity-50" />
        <div className="absolute right-8 bottom-2 w-12 h-12 rounded-full bg-accent opacity-30" />
        <div className="absolute right-2 top-12 w-8 h-8 rounded-full bg-accent opacity-40" />
      </CardContent>
    </Card>
  )
}
