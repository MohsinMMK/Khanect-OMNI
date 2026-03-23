'use client'

import { useState, useCallback, useMemo } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  type BarProps,
} from 'recharts'
import { cn } from '@/lib/utils'
import { ResponsiveChartContainer } from '@/components/ui/responsive-chart-container'

interface MonthEntry {
  month: string
  year: number
  label: string
  value: number
  breakdown: { label: string; value: number; color: string }[]
}

/* ── Mock data: Jan 2025 → Mar 2026 (15 months of history) ── */
const ALL_DATA: MonthEntry[] = [
  { month: 'Jan', year: 2025, label: "Jan '25", value: 1320, breakdown: [
    { label: 'Consultations', value: 480, color: 'bg-chart-1/80' },
    { label: 'Surgeries', value: 310, color: 'bg-chart-2/75' },
    { label: 'Lab & Diagnostics', value: 280, color: 'bg-chart-3/70' },
    { label: 'Pharmacy', value: 250, color: 'bg-chart-4/65' },
  ]},
  { month: 'Feb', year: 2025, label: "Feb '25", value: 1580, breakdown: [
    { label: 'Consultations', value: 560, color: 'bg-chart-1/80' },
    { label: 'Surgeries', value: 380, color: 'bg-chart-2/75' },
    { label: 'Lab & Diagnostics', value: 340, color: 'bg-chart-3/70' },
    { label: 'Pharmacy', value: 300, color: 'bg-chart-4/65' },
  ]},
  { month: 'Mar', year: 2025, label: "Mar '25", value: 1100, breakdown: [
    { label: 'Consultations', value: 400, color: 'bg-chart-1/80' },
    { label: 'Surgeries', value: 260, color: 'bg-chart-2/75' },
    { label: 'Lab & Diagnostics', value: 240, color: 'bg-chart-3/70' },
    { label: 'Pharmacy', value: 200, color: 'bg-chart-4/65' },
  ]},
  { month: 'Apr', year: 2025, label: "Apr '25", value: 1200, breakdown: [
    { label: 'Consultations', value: 420, color: 'bg-chart-1/80' },
    { label: 'Surgeries', value: 290, color: 'bg-chart-2/75' },
    { label: 'Lab & Diagnostics', value: 260, color: 'bg-chart-3/70' },
    { label: 'Pharmacy', value: 230, color: 'bg-chart-4/65' },
  ]},
  { month: 'May', year: 2025, label: "May '25", value: 1450, breakdown: [
    { label: 'Consultations', value: 520, color: 'bg-chart-1/80' },
    { label: 'Surgeries', value: 350, color: 'bg-chart-2/75' },
    { label: 'Lab & Diagnostics', value: 310, color: 'bg-chart-3/70' },
    { label: 'Pharmacy', value: 270, color: 'bg-chart-4/65' },
  ]},
  { month: 'Jun', year: 2025, label: "Jun '25", value: 1100, breakdown: [
    { label: 'Consultations', value: 390, color: 'bg-chart-1/80' },
    { label: 'Surgeries', value: 270, color: 'bg-chart-2/75' },
    { label: 'Lab & Diagnostics', value: 230, color: 'bg-chart-3/70' },
    { label: 'Pharmacy', value: 210, color: 'bg-chart-4/65' },
  ]},
  { month: 'Jul', year: 2025, label: "Jul '25", value: 1600, breakdown: [
    { label: 'Consultations', value: 580, color: 'bg-chart-1/80' },
    { label: 'Surgeries', value: 390, color: 'bg-chart-2/75' },
    { label: 'Lab & Diagnostics', value: 340, color: 'bg-chart-3/70' },
    { label: 'Pharmacy', value: 290, color: 'bg-chart-4/65' },
  ]},
  { month: 'Aug', year: 2025, label: "Aug '25", value: 920, breakdown: [
    { label: 'Consultations', value: 330, color: 'bg-chart-1/80' },
    { label: 'Surgeries', value: 220, color: 'bg-chart-2/75' },
    { label: 'Lab & Diagnostics', value: 200, color: 'bg-chart-3/70' },
    { label: 'Pharmacy', value: 170, color: 'bg-chart-4/65' },
  ]},
  { month: 'Sep', year: 2025, label: "Sep '25", value: 1860, breakdown: [
    { label: 'Consultations', value: 670, color: 'bg-chart-1/80' },
    { label: 'Surgeries', value: 450, color: 'bg-chart-2/75' },
    { label: 'Lab & Diagnostics', value: 400, color: 'bg-chart-3/70' },
    { label: 'Pharmacy', value: 340, color: 'bg-chart-4/65' },
  ]},
  { month: 'Oct', year: 2025, label: "Oct '25", value: 1400, breakdown: [
    { label: 'Consultations', value: 500, color: 'bg-chart-1/80' },
    { label: 'Surgeries', value: 340, color: 'bg-chart-2/75' },
    { label: 'Lab & Diagnostics', value: 300, color: 'bg-chart-3/70' },
    { label: 'Pharmacy', value: 260, color: 'bg-chart-4/65' },
  ]},
  { month: 'Nov', year: 2025, label: "Nov '25", value: 1700, breakdown: [
    { label: 'Consultations', value: 610, color: 'bg-chart-1/80' },
    { label: 'Surgeries', value: 410, color: 'bg-chart-2/75' },
    { label: 'Lab & Diagnostics', value: 370, color: 'bg-chart-3/70' },
    { label: 'Pharmacy', value: 310, color: 'bg-chart-4/65' },
  ]},
  { month: 'Dec', year: 2025, label: "Dec '25", value: 1540, breakdown: [
    { label: 'Consultations', value: 550, color: 'bg-chart-1/80' },
    { label: 'Surgeries', value: 370, color: 'bg-chart-2/75' },
    { label: 'Lab & Diagnostics', value: 330, color: 'bg-chart-3/70' },
    { label: 'Pharmacy', value: 280, color: 'bg-chart-4/65' },
  ]},
  { month: 'Jan', year: 2026, label: "Jan '26", value: 1380, breakdown: [
    { label: 'Consultations', value: 500, color: 'bg-chart-1/80' },
    { label: 'Surgeries', value: 320, color: 'bg-chart-2/75' },
    { label: 'Lab & Diagnostics', value: 290, color: 'bg-chart-3/70' },
    { label: 'Pharmacy', value: 270, color: 'bg-chart-4/65' },
  ]},
  { month: 'Feb', year: 2026, label: 'Feb \'26', value: 1620, breakdown: [
    { label: 'Consultations', value: 590, color: 'bg-chart-1/80' },
    { label: 'Surgeries', value: 400, color: 'bg-chart-2/75' },
    { label: 'Lab & Diagnostics', value: 350, color: 'bg-chart-3/70' },
    { label: 'Pharmacy', value: 280, color: 'bg-chart-4/65' },
  ]},
  { month: 'Mar', year: 2026, label: 'Mar \'26', value: 980, breakdown: [
    { label: 'Consultations', value: 360, color: 'bg-chart-1/80' },
    { label: 'Surgeries', value: 240, color: 'bg-chart-2/75' },
    { label: 'Lab & Diagnostics', value: 210, color: 'bg-chart-3/70' },
    { label: 'Pharmacy', value: 170, color: 'bg-chart-4/65' },
  ]},
]

const TARGET = 3000

const AVAILABLE_YEARS = [...new Set(ALL_DATA.map((d) => d.year))].sort()

const PERIOD_OPTIONS = [
  { label: 'This Month', months: 1 },
  { label: 'Last 3 Months', months: 3 },
  { label: 'Last 6 Months', months: 6 },
  { label: 'Last Year', months: 12 },
] as const

type PeriodMonths = (typeof PERIOD_OPTIONS)[number]['months']

const BAR_RADIUS = 8

/* ── Custom bar shape with hatching + circle indicator on active ── */
function CustomBar(props: {
  x?: number
  y?: number
  width?: number
  height?: number
  index?: number
  activeIndex: number | null
  selectedIndex: number | null
}) {
  const { x = 0, y = 0, width = 0, height = 0, index, activeIndex, selectedIndex } = props
  const isActive = index === activeIndex || index === selectedIndex
  const r = Math.min(BAR_RADIUS, width / 2)

  const path = `M${x},${y + height}
    V${y + r}
    Q${x},${y} ${x + r},${y}
    H${x + width - r}
    Q${x + width},${y} ${x + width},${y + r}
    V${y + height}Z`

  return (
    <g>
      <path
        d={path}
        fill={isActive ? 'url(#hatch-active)' : 'url(#hatch-inactive)'}
        stroke={isActive ? 'var(--foreground)' : 'var(--border)'}
        strokeWidth={isActive ? 2 : 1}
      />
      {isActive && (
        <circle
          cx={x + width / 2}
          cy={y - 2}
          r={5}
          fill="var(--background)"
          stroke="var(--foreground)"
          strokeWidth={2}
        />
      )}
    </g>
  )
}

/* ── Dark tooltip callout ── */
function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ value: number; payload: MonthEntry }>
  label?: string
}) {
  if (!active || !payload?.length) return null
  const entry = payload[0].payload
  return (
    <div className="rounded-2xl bg-foreground px-4 py-2.5 text-center text-background shadow-lg">
      <p className="text-xs font-medium">{entry.month} {entry.year}</p>
      <p className="text-sm font-bold">{payload[0].value.toLocaleString('en-IN')} pcs</p>
    </div>
  )
}

/* ── Month breakdown panel ── */
function BreakdownPanel({ entry, onClose }: { entry: MonthEntry; onClose: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="mb-2 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">{entry.month} {entry.year}</p>
          <p className="text-xs text-muted-foreground">{entry.value.toLocaleString('en-IN')} total</p>
        </div>
        <button
          onClick={onClose}
          className="flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Close breakdown"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto overscroll-contain pr-1 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-border">
        {entry.breakdown.map((item) => {
          const pct = Math.round((item.value / entry.value) * 100)
          return (
            <div key={item.label}>
              <div className="mb-1 flex items-center justify-between text-xs text-foreground/75">
                <span>{item.label}</span>
                <span className="tabular-nums font-medium">{item.value.toLocaleString('en-IN')}</span>
              </div>
              <div className="h-1.5 rounded-full bg-background/12">
                <div
                  className={`h-full rounded-full ${item.color}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

interface MonthlyOverviewChartProps {
  className?: string
}

export function MonthlyOverviewChart({ className }: MonthlyOverviewChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [period, setPeriod] = useState<PeriodMonths>(12)
  const [year, setYear] = useState<number | 'all'>('all')

  const visibleData = useMemo(() => {
    if (year !== 'all') return ALL_DATA.filter((d) => d.year === year)
    return ALL_DATA.slice(-period)
  }, [period, year])

  const avg = useMemo(
    () => Math.round(visibleData.reduce((s, d) => s + d.value, 0) / visibleData.length),
    [visibleData],
  )

  const selectedEntry = selectedIndex !== null ? visibleData[selectedIndex] : null

  const displayValue = selectedEntry ? selectedEntry.value : avg
  const targetPct = ((displayValue / TARGET) * 100).toFixed(1)

  const handleMouseEnter = useCallback((_: unknown, i: number) => setActiveIndex(i), [])
  const handleMouseLeave = useCallback(() => setActiveIndex(null), [])
  const handleClick = useCallback((_: unknown, i: number) => {
    setSelectedIndex((prev) => (prev === i ? null : i))
  }, [])
  const handleCloseBreakdown = useCallback(() => setSelectedIndex(null), [])

  return (
    <article
      className={cn(
        'group relative flex h-full min-h-[238px] flex-col overflow-hidden rounded-3xl border border-border',
        'bg-card p-4 text-foreground shadow-elevated transition-all duration-200 md:p-4 lg:min-h-0',
        'hover:-translate-y-0.5 hover:border-border/80 hover:shadow-xl',
        className,
      )}
    >
      {/* Decorative blur orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-foreground/5 blur-3xl transition-opacity duration-200 group-hover:opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full bg-muted blur-3xl"
      />

      {/* Header */}
      <div className="relative z-10 flex items-start justify-between gap-4">
        <div className="flex items-baseline gap-2">
          <h3 className="text-sm font-semibold tracking-tight text-foreground">
            Overview
          </h3>
          <p className="text-xs text-muted-foreground">Monthly Overview</p>
        </div>
        <div className="flex items-center gap-1.5">
          <select
            value={year}
            onChange={(e) => {
              const v = e.target.value
              setYear(v === 'all' ? 'all' : Number(v))
              setSelectedIndex(null)
            }}
            className="cursor-pointer appearance-none rounded-full border border-border bg-muted/50 px-3 py-1 pr-6 text-[11px] font-medium text-foreground/75 backdrop-blur-sm focus:outline-none focus:ring-1 focus:ring-ring"
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center' }}
          >
            <option value="all">All Years</option>
            {AVAILABLE_YEARS.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <select
            value={period}
            onChange={(e) => {
              setPeriod(Number(e.target.value) as PeriodMonths)
              setSelectedIndex(null)
            }}
            className="cursor-pointer appearance-none rounded-full border border-border bg-muted/50 px-3 py-1 pr-6 text-[11px] font-medium text-foreground/75 backdrop-blur-sm focus:outline-none focus:ring-1 focus:ring-ring"
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center' }}
          >
            {PERIOD_OPTIONS.map((opt) => (
              <option key={opt.months} value={opt.months}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chart area with optional breakdown */}
      <div className="relative z-10 mt-3 flex flex-1 gap-3">
        {/* Bar chart — shrinks when breakdown is open */}
        <div className={cn(
          'flex flex-col rounded-[1.1rem] border border-border bg-muted/20 p-3 backdrop-blur-[2px] transition-all duration-300',
          selectedEntry ? 'w-[58%]' : 'w-full',
        )}>
          {/* Stats row — inside chart area */}
          <div className="flex items-baseline justify-center gap-2 pb-1">
            <span className="text-2xl font-bold tracking-tight">
              {displayValue.toLocaleString('en-IN')}/{TARGET / 1000}K
            </span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
              {targetPct}% ▲
            </span>
          </div>
          <div className="h-[140px] w-full">
            <ResponsiveChartContainer>
              <BarChart data={visibleData} barCategoryGap="20%" margin={{ top: 12 }}>
                <defs>
                  <pattern
                    id="hatch-inactive"
                    patternUnits="userSpaceOnUse"
                    width="6"
                    height="6"
                    patternTransform="rotate(45)"
                  >
                    <line
                      x1="0" y1="0" x2="0" y2="6"
                      stroke="var(--muted-foreground)"
                      strokeOpacity={0.2}
                      strokeWidth="2"
                    />
                  </pattern>
                  <pattern
                    id="hatch-active"
                    patternUnits="userSpaceOnUse"
                    width="6"
                    height="6"
                    patternTransform="rotate(45)"
                  >
                    <line
                      x1="0" y1="0" x2="0" y2="6"
                      stroke="var(--muted-foreground)"
                      strokeOpacity={0.55}
                      strokeWidth="2"
                    />
                  </pattern>
                </defs>
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                />
                <Tooltip
                  content={<ChartTooltip />}
                  cursor={false}
                  offset={16}
                />
                <Bar
                  dataKey="value"
                  shape={((barProps: BarProps & { x: number; y: number; width: number; height: number; index: number }) => (
                    <CustomBar {...barProps} activeIndex={activeIndex} selectedIndex={selectedIndex} />
                  )) as BarProps['shape']}
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                  onClick={handleClick}
                  className="cursor-pointer"
                />
              </BarChart>
            </ResponsiveChartContainer>
          </div>
        </div>

        {/* Breakdown panel — slides in from right */}
        {selectedEntry && (
          <div className="w-[42%] animate-in slide-in-from-right-4 fade-in duration-300 rounded-[1.1rem] border border-border bg-muted/20 p-3 backdrop-blur-[2px]">
            <BreakdownPanel entry={selectedEntry} onClose={handleCloseBreakdown} />
          </div>
        )}
      </div>
    </article>
  )
}
