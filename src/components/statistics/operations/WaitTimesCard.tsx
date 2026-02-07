'use client'

import { Card, CardContent } from '@/components/ui/card'
import { generateWaitTimesData } from '../mock-data'

const waitData = generateWaitTimesData()

const stats = [
  { value: '24 min', label: 'AVERAGE' },
  { value: '1:30 h', label: 'LONGEST' },
  { value: '8 min', label: 'SHORTEST' },
]

export function WaitTimesCard() {
  return (
    <Card className="bg-accent-yellow border-none h-full overflow-hidden relative rounded-2xl">
      <CardContent className="p-5 h-full flex flex-col">
        <h3 className="text-lg font-semibold text-foreground mb-4">Wait Times:</h3>

        <div className="flex gap-6 mb-4">
          {stats.map((stat, idx) => (
            <div key={idx}>
              <p className="text-lg font-bold text-foreground">{stat.value}</p>
              <p className="text-[10px] text-foreground/60 uppercase tracking-wide">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Horizontal bars for per-department wait times */}
        <div className="flex-1 flex flex-col gap-2 justify-center">
          {waitData.map((item) => (
            <div key={item.department} className="flex items-center gap-2">
              <span className="text-[10px] text-foreground/60 w-20 truncate">{item.department}</span>
              <div className="flex-1 h-3 bg-foreground/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-foreground/70 rounded-full"
                  style={{ width: `${(item.waitTime / 60) * 100}%` }}
                />
              </div>
              <span className="text-[10px] font-medium text-foreground/70 w-8 text-right">{item.waitTime}m</span>
            </div>
          ))}
        </div>

        {/* Decorative Circles */}
        <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-[#e6c85a] opacity-60" />
        <div className="absolute -right-2 top-4 w-16 h-16 rounded-full bg-[#e6c85a] opacity-40" />
      </CardContent>
    </Card>
  )
}
