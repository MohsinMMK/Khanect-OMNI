import { Card, CardContent } from "@/components/ui/card"
import { ArrowDown, ArrowUp, Minus } from "lucide-react"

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
  
  return (
    <Card>
      <CardContent className="p-6">
        <p className="text-sm font-medium text-neutral-500 uppercase tracking-wide">{title}</p>
        <div className="mt-2 flex items-baseline gap-2">
           <span className="text-3xl font-bold text-neutral-900">{value}</span>
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-xs font-medium">
           {isZero ? (
             <span className="text-neutral-400 flex items-center">
                <Minus className="mr-1 h-3 w-3" /> 0%
             </span>
           ) : (
             <span className={`${isPositive ? 'text-emerald-600' : 'text-red-600'} flex items-center`}>
                {isPositive ? <ArrowUp className="mr-1 h-3 w-3" /> : <ArrowDown className="mr-1 h-3 w-3" />}
                {Math.abs(trend)}%
             </span>
           )}
           <span className="text-neutral-400">{trendLabel}</span>
        </div>
      </CardContent>
    </Card>
  )
}
