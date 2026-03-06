'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Clock } from '@/components/icons/phosphor'

const waitingPatients = [
  { name: 'Emma Wilson', visit: 'In clinic', time: '2h ago', initials: 'EW', color: 'bg-accent-pink' },
  { name: 'James Lee', visit: 'Telemedicine', time: '3h ago', initials: 'JL', color: 'bg-accent-green' },
  { name: 'Sofia Garcia', visit: 'In clinic', time: '5h ago', initials: 'SG', color: 'bg-accent-yellow' },
  { name: 'Oliver Brown', visit: 'Insurance', time: '1d ago', initials: 'OB', color: 'bg-accent-sage' },
]

export function WaitingBills() {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-foreground">Waiting for bills</h3>
        <span className="text-xs text-foreground/50 cursor-pointer hover:text-foreground/70">View all</span>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {waitingPatients.map((patient, i) => (
          <Card key={i} className="border-none bg-white rounded-2xl min-w-[180px] flex-shrink-0">
            <CardContent className="p-3">
              <div className="flex items-center gap-2 mb-2">
                <Avatar className="w-8 h-8">
                  <AvatarFallback className={`${patient.color} text-foreground text-xs font-medium`}>
                    {patient.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium text-foreground">{patient.name}</p>
                  <p className="text-xs text-foreground/50">{patient.visit}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-xs text-foreground/40">
                  <Clock className="w-3 h-3" />
                  {patient.time}
                </div>
                <button className="text-xs font-medium text-accent-pink hover:underline">
                  Request payment
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
