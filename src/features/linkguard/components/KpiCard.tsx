import { ChevronRight } from 'lucide-react'

import type { LinkguardMetric } from './types'

interface KpiCardProps {
  metric: LinkguardMetric
}

function buildSparklinePath(points: number[], width: number, height: number) {
  if (points.length === 0) return ''

  const max = Math.max(...points)
  const min = Math.min(...points)
  const range = max - min || 1
  const stepX = width / (points.length - 1)

  return points
    .map((point, index) => {
      const x = index * stepX
      const y = height - ((point - min) / range) * height
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')
}

export function KpiCard({ metric }: KpiCardProps) {
  const sparklinePath = buildSparklinePath(metric.series, 380, 76)
  const fillPath = `${sparklinePath} L 380 76 L 0 76 Z`

  return (
    <article className="rounded-xl border border-sidebar-border bg-sidebar-accent/40 px-4 py-3 shadow-soft">
      <div className="flex items-center gap-1 text-[13px] text-sidebar-foreground/55">
        <span>{metric.title}</span>
        <ChevronRight className="h-3.5 w-3.5" />
      </div>
      <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
        <p className="text-[34px] font-semibold leading-none tracking-tight text-sidebar-foreground md:text-[40px]">
          {metric.value}
        </p>
        <div className="h-[76px] w-full max-w-[380px]">
          <svg
            aria-hidden="true"
            className="h-full w-full"
            viewBox="0 0 380 76"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="linkguard-spark-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.3" />
                <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={fillPath} fill="url(#linkguard-spark-fill)" />
            <path
              d={sparklinePath}
              fill="none"
              stroke="var(--color-accent)"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      </div>
    </article>
  )
}
