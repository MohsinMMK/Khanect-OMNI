import type { Icon as PhosphorIcon } from '@phosphor-icons/react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface StatsCardProps {
  title: string
  value: string | number
  icon: PhosphorIcon
  trend?: {
    value: number
    label: string
    positive?: boolean
  }
  accentTone: 'tone1' | 'tone2' | 'tone3' | 'tone4'
}

const accentBorderClasses = {
  tone1: 'border-l-chart-1',
  tone2: 'border-l-chart-2',
  tone3: 'border-l-chart-3',
  tone4: 'border-l-chart-4',
}

const accentBgClasses = {
  tone1: 'bg-chart-1/16',
  tone2: 'bg-chart-2/16',
  tone3: 'bg-chart-3/16',
  tone4: 'bg-chart-4/16',
}

const accentTextClasses = {
  tone1: 'text-chart-1',
  tone2: 'text-chart-2',
  tone3: 'text-chart-3',
  tone4: 'text-chart-4',
}

export function StatsCard({ title, value, icon: Icon, trend, accentTone }: StatsCardProps) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <Card 
        className={cn(
          'border-l-4 transition-all duration-200 hover:shadow-lg',
          accentBorderClasses[accentTone]
        )}
      >
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          <div className={cn(
            'h-8 w-8 rounded-lg flex items-center justify-center',
            accentBgClasses[accentTone]
          )}>
            <Icon className={cn('h-4 w-4', accentTextClasses[accentTone])} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{value}</div>
          {trend && (
            <p className={cn(
              'text-xs mt-1',
              trend.positive ? 'text-success' : 'text-destructive'
            )}>
              {trend.positive ? '↑' : '↓'} {Math.abs(trend.value)}% {trend.label}
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
