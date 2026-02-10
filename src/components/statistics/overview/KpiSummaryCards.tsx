'use client'

import { Card, CardContent } from '@/components/ui/card'

const kpis = [
  {
    title: 'Total Patients',
    value: '1,247',
    trend: '+12% from last month',
    bg: 'bg-accent-yellow',
    decorative: (
      <>
        <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-[#4A6F96] opacity-60" />
        <div className="absolute -right-2 top-4 w-16 h-16 rounded-full bg-[#4A6F96] opacity-40" />
      </>
    ),
  },
  {
    title: 'Revenue',
    value: '$425.2k',
    trend: '+8% from last month',
    bg: 'bg-accent-green',
    decorative: (
      <>
        <div className="absolute right-4 bottom-2 text-[#7A9DBE] opacity-60">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L9.19 8.63L2 9.24L7.46 13.97L5.82 21L12 17.27L18.18 21L16.54 13.97L22 9.24L14.81 8.63L12 2Z"/>
          </svg>
        </div>
        <div className="absolute right-16 top-8 text-[#7A9DBE] opacity-40">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L9.19 8.63L2 9.24L7.46 13.97L5.82 21L12 17.27L18.18 21L16.54 13.97L22 9.24L14.81 8.63L12 2Z"/>
          </svg>
        </div>
      </>
    ),
  },
  {
    title: 'Avg Stay',
    value: '4.2 days',
    trend: '-0.3 days from last month',
    bg: 'bg-accent-sage',
    decorative: (
      <>
        <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-[#4A6F96] opacity-50" />
        <div className="absolute right-8 bottom-2 w-12 h-12 rounded-full bg-[#4A6F96] opacity-30" />
        <div className="absolute right-2 top-12 w-8 h-8 rounded-full bg-[#4A6F96] opacity-40" />
      </>
    ),
  },
  {
    title: 'Satisfaction',
    value: '94.2%',
    trend: '+2.1% from last month',
    bg: 'bg-accent-pink',
    decorative: (
      <div className="absolute right-4 top-4 text-[#7A9DBE] opacity-60">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
      </div>
    ),
  },
]

export function KpiSummaryCards() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
      {kpis.map((kpi) => (
        <Card key={kpi.title} className={`${kpi.bg} border-none overflow-hidden relative rounded-2xl`}>
          <CardContent className="p-5">
            <h3 className="text-sm font-medium text-foreground/70">{kpi.title}</h3>
            <p className="text-2xl font-bold text-foreground mt-1">{kpi.value}</p>
            <p className="text-xs text-foreground/60 mt-1">{kpi.trend}</p>
            {kpi.decorative}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
