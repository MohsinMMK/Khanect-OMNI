import { cn } from '@/lib/utils'
import { Activity, BedDouble, UserCheck, Siren, HeartPulse, Share2 } from '@/components/icons/phosphor'
import type { CensusSlice } from './types'

const censusIcons: Record<string, typeof Activity> = {
  inpatient: BedDouble,
  outpatient: UserCheck,
  emergency: Siren,
  icu: HeartPulse,
}

interface PatientCensusCardProps {
  slices: CensusSlice[]
  totalPatients?: number
  title?: string
  periodLabel?: string
  className?: string
}

function SemiCircleGauge({ segments, size = 200 }: { segments: CensusSlice[]; size?: number }) {
  const strokeWidth = 20
  const center = size / 2
  const radius = (size - strokeWidth) / 2
  const halfCircumference = Math.PI * radius
  const total = segments.reduce((sum, s) => sum + s.value, 0)
  const gap = 4

  const paths: { key: string; color: string; dashArray: string; dashOffset: number }[] = []
  let consumed = 0

  if (total > 0) {
    const drawableLength = halfCircumference - gap * segments.length
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i]
      const segLength = Math.max(0, (seg.value / total) * drawableLength)
      const offset = -(consumed + i * gap)
      paths.push({
        key: seg.key,
        color: seg.color,
        dashArray: `${segLength} ${2 * Math.PI * radius - segLength}`,
        dashOffset: offset,
      })
      consumed += segLength
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size / 2 + strokeWidth}`}
      className="block w-full"
      aria-hidden="true"
    >
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke="var(--background)"
        strokeOpacity={0.14}
        strokeWidth={strokeWidth}
        strokeDasharray={`${halfCircumference} ${2 * Math.PI * radius}`}
        transform={`rotate(180 ${center} ${center})`}
      />
      {paths.map((path) => (
        <circle
          key={path.key}
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={path.color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={path.dashArray}
          strokeDashoffset={path.dashOffset}
          transform={`rotate(180 ${center} ${center})`}
        />
      ))}
    </svg>
  )
}

export function PatientCensusCard({
  slices,
  totalPatients,
  title = 'Patient Census',
  periodLabel = 'Today',
  className,
}: PatientCensusCardProps) {
  const total = totalPatients ?? slices.reduce((sum, slice) => sum + slice.value, 0)

  return (
    <article
      className={cn(
        'group relative flex h-full min-h-[238px] flex-col overflow-hidden rounded-3xl border border-border',
        'bg-card p-4 text-foreground shadow-elevated transition-all duration-200 md:p-4 lg:min-h-0',
        'hover:-translate-y-0.5 hover:border-border/80 hover:shadow-xl',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-foreground/5 blur-3xl transition-opacity duration-200 group-hover:opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full bg-muted blur-3xl"
      />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold tracking-tight text-foreground">{title}</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-border bg-muted/50 px-3 py-1 text-[11px] font-medium text-foreground/75 backdrop-blur-sm">
            {periodLabel}
          </span>
          <button className="rounded-lg border border-border bg-muted/30 p-1.5 text-muted-foreground hover:text-foreground transition-colors">
            <Share2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Semi-circle gauge + total */}
      <div className="relative z-10 mt-2 flex flex-col items-center">
        <div className="relative w-[180px]">
          <SemiCircleGauge segments={slices} size={180} />
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
            <span className="text-3xl font-semibold tracking-tight text-foreground tabular-nums">{total}</span>
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Patients
            </span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="relative z-10 mt-4 flex flex-col gap-1.5">
        {slices.map((slice) => {
          const Icon = censusIcons[slice.key] || Activity
          // Map color var to Tailwind bg class
          const bgClass = slice.color === 'var(--chart-1)' ? 'bg-chart-1'
            : slice.color === 'var(--chart-2)' ? 'bg-chart-2'
            : slice.color === 'var(--chart-3)' ? 'bg-chart-3'
            : slice.color === 'var(--chart-4)' ? 'bg-chart-4'
            : slice.color === 'var(--chart-5)' ? 'bg-chart-5'
            : 'bg-muted-foreground'
          return (
            <div
              key={slice.key}
              className="flex items-center gap-3 px-1 py-0.5"
            >
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${bgClass}`}
                aria-hidden="true"
              />
              <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <span className="flex-1 text-xs font-medium text-foreground/85">{slice.label}</span>
              <span className="text-xs font-semibold tabular-nums text-foreground">{slice.value.toLocaleString()}</span>
              <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">{slice.percent.toFixed(1)}%</span>
            </div>
          )
        })}
      </div>
    </article>
  )
}
