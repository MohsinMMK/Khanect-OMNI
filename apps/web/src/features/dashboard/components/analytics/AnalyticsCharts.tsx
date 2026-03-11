"use client"

import * as React from "react"
import { ResponsiveChartContainer } from "@/components/ui/responsive-chart-container"
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

// --- Mock Data Generators (Simulated) ---
// Use static data for SSR compatibility with cacheComponents
// Dynamic data will be used on client side only

// Seeded pseudo-random for consistent SSR/CSR
const seededRandom = (seed: number) => {
  const x = Math.sin(seed++) * 10000
  return x - Math.floor(x)
}

const generateTrendData = (days = 30, seedOffset = 0) => {
  return Array.from({ length: days }, (_, i) => {
    const seed = i + seedOffset
    // Use static date for SSR consistency
    const baseDate = new Date('2026-03-11T00:00:00Z').getTime()
    return {
      date: new Date(baseDate - (days - 1 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      occupancy: 65 + Math.floor(seededRandom(seed) * 25), // 65-90%
      revenue: 40000 + Math.floor(seededRandom(seed + 1000) * 15000),
    }
  })
}

const DEPARTMENT_DATA = [
  { name: 'Emergency', value: 450, color: 'var(--foreground)' },
  { name: 'Surgery', value: 300, color: 'var(--border)' },
  { name: 'Pediatrics', value: 200, color: 'var(--muted-foreground)' },
  { name: 'General', value: 550, color: 'var(--accent)' },
]

const FINANCIAL_DATA = [
  { month: 'Jan', revenue: 120000, expenses: 98000 },
  { month: 'Feb', revenue: 135000, expenses: 100000 },
  { month: 'Mar', revenue: 128000, expenses: 105000 },
  { month: 'Apr', revenue: 142000, expenses: 102000 },
  { month: 'May', revenue: 151000, expenses: 108000 },
  { month: 'Jun', revenue: 160000, expenses: 110000 },
]

// --- Components ---

interface ChartProps {
  title: string
  description?: string
  className?: string
}

const CHART_TOOLTIP_CONTENT_SHADOW = "0 4px 6px -1px color-mix(in oklch, var(--muted-foreground) 22%, transparent)"
const CHART_TOOLTIP_CONTENT_SHADOW_ALT = "0 10px 15px -3px color-mix(in oklch, var(--muted-foreground) 24%, transparent)"

export function OccupancyTrendChart({ title, description, className }: ChartProps) {
  const data = React.useMemo(() => generateTrendData(14), [])
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return <Card className={className}><div className="h-[300px] flex items-center justify-center">Loading Chart...</div></Card>

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveChartContainer>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorOccupancy" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--foreground)" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="var(--foreground)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
            <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: 'var(--muted-foreground)', fontSize: 12}} 
                dy={10}
            />
            <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: 'var(--muted-foreground)', fontSize: 12}} 
                domain={[0, 100]}
                unit="%"
            />
            <Tooltip 
                contentStyle={{
                  borderRadius: '8px',
                  border: 'none',
                  boxShadow: CHART_TOOLTIP_CONTENT_SHADOW,
                }}
            />
            <Area 
                type="monotone" 
                dataKey="occupancy" 
                stroke="var(--foreground)" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorOccupancy)" 
                activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveChartContainer>
      </CardContent>
    </Card>
  )
}

export function DepartmentDistributionChart({ title, description, className }: ChartProps) {
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])

  if (!mounted) return <Card className={className}><div className="h-[300px] flex items-center justify-center">Loading Chart...</div></Card>

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveChartContainer>
          <PieChart>
            <Pie
              data={DEPARTMENT_DATA}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {DEPARTMENT_DATA.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend verticalAlign="bottom" height={36}/>
          </PieChart>
        </ResponsiveChartContainer>
      </CardContent>
    </Card>
  )
}

export function FinancialComparisonChart({ title, description, className }: ChartProps) {
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])
  
  if (!mounted) return <Card className={className}><div className="h-[300px] flex items-center justify-center">Loading Chart...</div></Card>

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveChartContainer>
          <BarChart data={FINANCIAL_DATA}>
            <CartesianGrid strokeDasharray="3 3" vertical={false}  stroke="var(--border)"/>
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: 'var(--muted-foreground)', fontSize: 12}} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: 'var(--muted-foreground)', fontSize: 12}} tickFormatter={(value) => `$${value/1000}k`} />
            <Tooltip 
                 formatter={(value) => [`$${value}`, undefined]}
                 cursor={{fill: 'transparent'}}
                 contentStyle={{
                   borderRadius: '8px',
                   border: 'none',
                   boxShadow: CHART_TOOLTIP_CONTENT_SHADOW_ALT,
                 }}
            />
            <Legend verticalAlign="top" align="right" />
            <Bar dataKey="revenue" name="Revenue" fill="var(--foreground)" radius={[4, 4, 0, 0]} maxBarSize={40} />
            <Bar dataKey="expenses" name="Expenses" fill="var(--muted-foreground)" radius={[4, 4, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ResponsiveChartContainer>
      </CardContent>
    </Card>
  )
}
