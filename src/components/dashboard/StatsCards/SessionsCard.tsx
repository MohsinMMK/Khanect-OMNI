'use client'

import { Card, CardContent } from '@/components/ui/card'

const sessions = [
  { time: '03:45 h', label: 'IN CLINIC' },
  { time: '02:00 min', label: 'VIDEO CALLS' },
  { time: '00:24 min', label: 'IN CHAT' },
]

export function SessionsCard() {
  return (
    <Card className="bg-accent-green border-none h-full overflow-hidden relative">
      <CardContent className="p-5 h-full flex flex-col">
        <h3 className="text-lg font-semibold text-foreground mb-4">Sessions:</h3>

        {/* Session Stats */}
        <div className="flex gap-5">
          {sessions.map((session, idx) => (
            <div key={idx}>
              <p className="text-lg font-bold text-foreground">{session.time}</p>
              <p className="text-[10px] text-foreground/60 uppercase tracking-wide">{session.label}</p>
            </div>
          ))}
        </div>

        {/* Decorative Star Shape */}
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
      </CardContent>
    </Card>
  )
}
