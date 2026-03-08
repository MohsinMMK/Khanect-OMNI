import type { Icon as TablerIcon } from '@tabler/icons-react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface StatsCardProps {
  title: string
  value: string | number
  icon: TablerIcon
  trend?: {
    value: number
    label: string
    positive?: boolean
  }
  accentColor: 'yellow' | 'pink' | 'sage' | 'sky'
}

const accentColors = {
  yellow: 'var(--chart-series-2)',
  pink: 'var(--chart-series-1)',
  sage: 'var(--chart-series-4)',
  sky: 'var(--chart-series-3)',
}

export function StatsCard({ title, value, icon: Icon, trend, accentColor }: StatsCardProps) {
  const accent = accentColors[accentColor]

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <Card 
        className="border-l-4 transition-all duration-200 hover:shadow-lg"
        style={{ borderLeftColor: accent }}
      >
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          <div 
            className="h-8 w-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `color-mix(in srgb, ${accent} 16%, transparent)` }}
          >
            <Icon className="h-4 w-4" style={{ color: accent }} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{value}</div>
          {trend && (
            <p className={cn(
              'text-xs mt-1',
              trend.positive ? 'text-accent-sage' : 'text-destructive'
            )}>
              {trend.positive ? '↑' : '↓'} {Math.abs(trend.value)}% {trend.label}
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
