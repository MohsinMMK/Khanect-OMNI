'use client'

import { Card, CardContent } from '@/components/ui/card'

const outcomes = [
  { value: '82%', label: 'IMPROVED' },
  { value: '14%', label: 'STABLE' },
  { value: '4%', label: 'DECLINED' },
]

export function PatientOutcomesCard() {
  return (
    <Card className="bg-accent-pink border-none h-full overflow-hidden relative rounded-2xl">
      <CardContent className="p-5 h-full flex flex-col">
        <h3 className="text-lg font-semibold text-foreground mb-4">Patient Outcomes:</h3>

        <div className="flex gap-6">
          {outcomes.map((outcome, idx) => (
            <div key={idx}>
              <p className="text-lg font-bold text-foreground">{outcome.value}</p>
              <p className="text-[10px] text-foreground/60 uppercase tracking-wide">{outcome.label}</p>
            </div>
          ))}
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
