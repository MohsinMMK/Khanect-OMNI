'use client'

import { Card, CardContent } from '@/components/ui/card'
import { ResponsiveChartContainer } from '@/components/ui/responsive-chart-container'
import { LineChart, Line } from 'recharts'
import { generateTreatmentData } from '../mock-data'

const treatmentData = generateTreatmentData()

export function TreatmentSuccessCard() {
  return (
    <Card className="bg-accent-yellow border-none h-full overflow-hidden relative rounded-2xl">
      <CardContent className="p-5 h-full flex flex-col">
        <h3 className="text-lg font-semibold text-foreground mb-4">Treatment Success:</h3>

        <p className="text-3xl font-bold text-foreground">87.5%</p>
        <p className="text-xs text-foreground/60 mt-1">+2.3% from last month</p>

        {/* Sparkline */}
        <div className="flex-1 min-h-[60px] mt-4">
          <ResponsiveChartContainer>
            <LineChart data={treatmentData}>
              <Line
                type="monotone"
                dataKey="successRate"
                stroke="var(--foreground)"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveChartContainer>
        </div>

        {/* Decorative Circles */}
        <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-accent opacity-60" />
        <div className="absolute -right-2 top-4 w-16 h-16 rounded-full bg-accent opacity-40" />
      </CardContent>
    </Card>
  )
}
