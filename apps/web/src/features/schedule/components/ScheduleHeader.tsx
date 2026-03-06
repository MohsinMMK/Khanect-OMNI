'use client'

import { Pencil, Plus, RefreshCw } from '@/components/icons/phosphor'
import { useTenant } from '@/features/auth/context/TenantContext'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'


interface ScheduleHeaderProps {
  onRefresh: () => void
  onAddEvent: () => void
  onEditEvent: () => void
  canEditSelectedEvent: boolean
  isRefreshing: boolean
  isActionLoading: boolean
}

export function ScheduleHeader({
  onRefresh,
  onAddEvent,
  onEditEvent,
  canEditSelectedEvent,
  isRefreshing,
  isActionLoading,
}: ScheduleHeaderProps) {
  const { profile } = useTenant()
  const displayName = profile?.full_name || 'Doctor'

  return (
    <div className="mb-2 flex items-start justify-between">
      <h1 className="text-2xl font-semibold text-foreground">
        Stay up to date, Dr. {displayName}
      </h1>

      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 rounded-lg"
          onClick={onRefresh}
          disabled={isActionLoading}
          aria-label="Refresh schedule"
        >
          <RefreshCw className={cn('h-4 w-4', isRefreshing ? 'animate-spin' : '')} />
        </Button>

        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 rounded-lg"
          onClick={onEditEvent}
          disabled={!canEditSelectedEvent || isActionLoading}
          aria-label="Edit selected event"
        >
          <Pencil className="h-4 w-4" />
        </Button>

        <Button
          className="gap-2 rounded-xl bg-foreground px-5 text-background hover:bg-foreground/90"
          onClick={onAddEvent}
          disabled={isActionLoading}
        >
          <Plus className="h-4 w-4" />
          Add event
        </Button>
      </div>
    </div>
  )
}
