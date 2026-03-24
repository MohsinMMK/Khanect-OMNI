'use client'

/**
 * Staff utility functions
 */

import { cn } from '@/lib/utils'
import { DAY_LABELS } from '../types'
import type { StaffMember } from '../types'

/**
 * Get initials from a name (removes "Dr." prefix)
 */
export function getInitials(name: string): string {
  return name
    .replace(/^Dr\.\s*/, '')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export const MAX_VISIBLE_DEPTS = 2

/**
 * Working days display component
 */
export function WorkingDays({ days }: { days: boolean[] }) {
  return (
    <div className="flex items-center gap-1">
      {DAY_LABELS.map((label, i) => (
        <span
          key={`${label}-${i}`}
          className={cn(
            'flex size-6 items-center justify-center rounded-full text-[11px] font-medium',
            days[i]
              ? 'bg-primary/15 text-primary'
              : 'bg-muted text-muted-foreground/40'
          )}
        >
          {label}
        </span>
      ))}
    </div>
  )
}

/**
 * Department tags display component
 */
export function DepartmentTags({ departments }: { departments: string[] }) {
  const visible = departments.slice(0, MAX_VISIBLE_DEPTS)
  const overflow = departments.length - MAX_VISIBLE_DEPTS

  return (
    <div className="flex flex-wrap items-center gap-1">
      <span className="text-sm text-foreground/80">{visible.join(', ')}</span>
      {overflow > 0 && <span className="text-xs font-medium text-primary">+{overflow}</span>}
    </div>
  )
}

/**
 * Employment type badge component
 */
export function TypeBadge({ type }: { type: StaffMember['type'] }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
        type === 'full-time'
          ? 'bg-chart-2/15 text-chart-2'
          : 'bg-warning/15 text-warning-foreground'
      )}
    >
      {type === 'full-time' ? 'Full-time' : 'Part-time'}
    </span>
  )
}
