'use client'

import { Card, CardContent } from '@/components/ui/card'

const conditions = [
  { count: 14, label: 'STABLE' },
  { count: 5, label: 'FAIR' },
  { count: 1, label: 'CRITICAL' },
]

export function ConditionCard() {
  return (
    <Card className="bg-accent-sage border-none h-full overflow-hidden relative">
      <CardContent className="p-5 h-full flex flex-col">
        <h3 className="text-lg font-semibold text-foreground mb-4">By condition:</h3>

        {/* Condition Stats */}
        <div className="flex gap-6">
          {conditions.map((condition, idx) => (
            <div key={idx}>
              <p className="text-lg font-bold text-foreground">
                {condition.count} <span className="font-normal text-sm">pers</span>
              </p>
              <p className="text-[10px] text-foreground/60 uppercase tracking-wide">{condition.label}</p>
            </div>
          ))}
        </div>

        {/* Decorative Shapes */}
        <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-[#889a56] opacity-50" />
        <div className="absolute right-8 bottom-2 w-12 h-12 rounded-full bg-[#889a56] opacity-30" />
        <div className="absolute right-2 top-12 w-8 h-8 rounded-full bg-[#889a56] opacity-40" />
      </CardContent>
    </Card>
  )
}
