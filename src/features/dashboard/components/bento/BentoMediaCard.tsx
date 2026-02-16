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

      <div className="relative z-10 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-background">{title}</h3>
          <p className="mt-1 text-xs text-background/65">{description}</p>
        </div>
        {badge && (
          <span className="rounded-full border border-background/20 bg-background/8 px-3 py-1 text-[11px] font-medium text-background/75 backdrop-blur-sm">
            {badge}
          </span>
        )}
      </div>

      <div className={cn('relative z-10 mt-5 grid gap-2', stats.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-background/15 bg-background/7 px-3 py-2 backdrop-blur-[2px]"
          >
            <p className="text-sm font-semibold tracking-tight text-background">{stat.value}</p>
            <p className="mt-1 text-[11px] uppercase tracking-wide text-background/60">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="relative z-10 mt-4 flex flex-1 rounded-[1.1rem] border border-background/15 bg-background/6 p-4 backdrop-blur-[2px]">
        {media}
      </div>
    </article>
  )
}
