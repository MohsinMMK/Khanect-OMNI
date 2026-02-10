'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

const transactions = [
  { provider: 'Dr. Sarah Mitchell', amount: '+$320.00', id: 'TXN-4821', time: '2 min ago', initials: 'SM', color: 'bg-accent-pink' },
  { provider: 'Dr. James Wilson', amount: '+$185.00', id: 'TXN-4820', time: '15 min ago', initials: 'JW', color: 'bg-accent-green' },
  { provider: 'Dr. Emily Chen', amount: '+$450.00', id: 'TXN-4819', time: '1h ago', initials: 'EC', color: 'bg-accent-yellow' },
  { provider: 'Dr. Michael Ross', amount: '+$210.00', id: 'TXN-4818', time: '2h ago', initials: 'MR', color: 'bg-accent-sage' },
]

export function LatestTransactions() {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-foreground">Latest transaction</h3>
        <span className="text-xs text-foreground/50 cursor-pointer hover:text-foreground/70">View all</span>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {transactions.map((tx, i) => (
          <Card key={i} className="border-none bg-white rounded-2xl min-w-[200px] flex-shrink-0">
            <CardContent className="p-3">
              <div className="flex items-center gap-2 mb-2">
                <Avatar className="w-8 h-8">
                  <AvatarFallback className={`${tx.color} text-foreground text-xs font-medium`}>
                    {tx.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium text-foreground">{tx.provider}</p>
                  <p className="text-xs text-foreground/40">{tx.id}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                  {tx.amount}
                </span>
                <span className="text-xs text-foreground/40">{tx.time}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
