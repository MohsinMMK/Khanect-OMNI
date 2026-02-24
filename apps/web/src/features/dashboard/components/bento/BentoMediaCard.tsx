import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { BentoStat } from './types'

interface BentoMediaCardProps {
  title: string
  description: string
  badge?: string
  stats: BentoStat[]
  media: ReactNode
  className?: string
}

export function BentoMediaCard({
  title,
  description,
  badge,
  stats,
  media,
  className,
}: BentoMediaCardProps) {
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

      <div className="relative z-10 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-foreground">{title}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </div>
        {badge && (
          <span className="rounded-full border border-border bg-muted/50 px-3 py-1 text-[11px] font-medium text-foreground/75 backdrop-blur-sm">
            {badge}
          </span>
        )}
      </div>

      <div className={cn('relative z-10 mt-3 grid gap-2', stats.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-border bg-muted/30 px-3 py-2 backdrop-blur-[2px]"
          >
            <p className="text-sm font-semibold tracking-tight text-foreground">{stat.value}</p>
            <p className="mt-1 text-[11px] uppercase tracking-wide text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="relative z-10 mt-3 flex flex-1 rounded-[1.1rem] border border-border bg-muted/20 p-3 backdrop-blur-[2px]">
        {media}
      </div>
    </article>
  )
}
