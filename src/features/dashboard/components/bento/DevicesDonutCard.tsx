import { cn } from '@/lib/utils'
import { DonutRing } from './DonutRing'
import type { DeviceSlice } from './types'

interface DevicesDonutCardProps {
  slices: DeviceSlice[]
  totalClicks?: number
  title?: string
  periodLabel?: string
  className?: string
}

export function DevicesDonutCard({
  slices,
  totalClicks,
  title = 'Devices',
  periodLabel = 'Last Month',
  className,
}: DevicesDonutCardProps) {
  const total = totalClicks ?? slices.reduce((sum, slice) => sum + slice.value, 0)

  return (
    <article
      className={cn(
        'group relative flex h-full min-h-[238px] flex-col overflow-hidden rounded-3xl border border-background/15',
        'bg-foreground p-6 text-background shadow-elevated transition-all duration-200 md:p-6 lg:min-h-0',
        'hover:-translate-y-0.5 hover:border-background/20 hover:shadow-xl',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-background/8 blur-3xl transition-opacity duration-200 group-hover:opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full bg-background/6 blur-3xl"
      />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-background">{title}</h3>
          <p className="mt-1 text-xs text-background/65">Traffic distribution by device type</p>
        </div>
        <span className="rounded-full border border-background/20 bg-background/8 px-3 py-1 text-[11px] font-medium text-background/75 backdrop-blur-sm">
          {periodLabel}
        </span>
      </div>

      <div className="relative z-10 mt-5 grid grid-cols-1 gap-4 sm:grid-cols-[170px_1fr] sm:items-center">
        <div className="relative mx-auto size-[170px] sm:mx-0">
          <DonutRing segments={slices} className="drop-shadow-sm" />
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-semibold tracking-tight text-background tabular-nums">{total}</span>
            <span className="mt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-background/60">
              Clicks
            </span>
          </div>
        </div>

        <div className="space-y-2 sm:space-y-2">
          {slices.map((slice) => (
            <div
              key={slice.key}
              className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-3 rounded-lg border border-background/12 bg-background/6 px-3 py-2 backdrop-blur-[2px]"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: slice.color }}
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-background/85">{slice.label}</span>
              <span className="text-xs font-semibold tabular-nums text-background">{slice.value.toLocaleString()}</span>
              <span className="text-xs tabular-nums text-background/60">{slice.percent.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </div>
    </article>
  )
}
