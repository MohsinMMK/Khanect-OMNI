'use client'

import { Card, CardContent } from '@/components/ui/card'
import { TrendingUp, TrendingDown, LucideIcon } from '@/components/icons/phosphor'
import { cn } from '@/lib/utils'

interface BillingStatCardProps {
  title: string
  amount: string
  trend: number
  subtitle: string
  bgColor: string
  icon: LucideIcon
}

export function BillingStatCard({ title, amount, trend, subtitle, bgColor, icon: Icon }: BillingStatCardProps) {
  const isPositive = trend > 0

  return (
    <Card className={cn('border-none rounded-2xl overflow-hidden relative', bgColor)}>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <Icon className="w-4 h-4 text-foreground/60" />
          <span className="text-xs font-medium text-foreground/70">{title}</span>
        </div>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xl font-bold text-foreground">{amount}</p>
            <p className="text-xs text-foreground/50 mt-1">{subtitle}</p>
          </div>
          <div className={cn(
            'flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full',
            isPositive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
          )}>
            {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {isPositive ? '+' : ''}{trend}%
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
