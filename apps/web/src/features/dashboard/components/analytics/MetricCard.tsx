import { Card, CardContent } from "@/components/ui/card"
import { ArrowDown, ArrowUp, Minus } from "@/components/icons/phosphor"

interface MetricCardProps {
  title: string
  value: string
  trend: number
  trendLabel?: string
  neutral?: boolean
}

export function MetricCard({ title, value, trend, trendLabel = "vs last month", neutral }: MetricCardProps) {
  const isPositive = trend > 0
  const isZero = trend === 0
  const isNeutral = neutral ?? isZero
  
  return (
    <Card>
      <CardContent className="p-6">
        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
        <div className="mt-2 flex items-baseline gap-2">
           <span className="text-3xl font-bold text-foreground">{value}</span>
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-xs font-medium">
           {isNeutral ? (
             <span className="text-muted-foreground flex items-center">
                <Minus className="mr-1 h-3 w-3" /> 0%
             </span>
           ) : (
             <span className={`${isPositive ? 'text-accent' : 'text-destructive'} flex items-center`}>
                {isPositive ? <ArrowUp className="mr-1 h-3 w-3" /> : <ArrowDown className="mr-1 h-3 w-3" />}
                {Math.abs(trend)}%
             </span>
           )}
           <span className="text-muted-foreground">{trendLabel}</span>
        </div>
      </CardContent>
    </Card>
  )
}
