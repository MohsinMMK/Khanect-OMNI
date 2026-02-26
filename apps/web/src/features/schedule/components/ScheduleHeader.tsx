'use client'

import { ChevronDown, ChevronLeft, ChevronRight, Pencil, Plus, RefreshCw } from 'lucide-react'
import { useTenant } from '@/features/auth/context/TenantContext'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ScheduleHeaderProps {
  rangeLabel: string
  view: 'today' | 'week' | 'month'
  onViewChange: (view: 'today' | 'week' | 'month') => void
  onPrev: () => void
  onNext: () => void
  onToday: () => void
  onOpenDatePicker: () => void
  onRefresh: () => void
  onAddEvent: () => void
  onEditEvent: () => void
  canEditSelectedEvent: boolean
  isRefreshing: boolean
  isActionLoading: boolean
}

export function ScheduleHeader({
  rangeLabel,
  view,
  onViewChange,
  onPrev,
  onNext,
  onToday,
  onOpenDatePicker,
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
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          Stay up to date, Dr. {displayName}
        </h1>

        <div className="mt-3 flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={onPrev}
            disabled={isActionLoading}
            aria-label="Go to previous range"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <button
            type="button"
            onClick={onOpenDatePicker}
            className="flex items-center gap-2 rounded-full bg-cream-dark px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-cream"
            aria-label="Open date picker"
            disabled={isActionLoading}
          >
            {rangeLabel}
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={onNext}
            disabled={isActionLoading}
            aria-label="Go to next range"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-full bg-cream-dark p-1">
          {(['today', 'week', 'month'] as const).map((candidateView) => (
            <button
              key={candidateView}
              onClick={() => {
                onViewChange(candidateView)
                if (candidateView === 'today') onToday()
              }}
              disabled={isActionLoading}
              className={cn(
                'rounded-full px-4 py-2 text-sm font-medium capitalize transition-colors',
                view === candidateView
                  ? 'bg-sidebar text-white'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {candidateView === 'today'
                ? 'Today'
                : candidateView === 'week'
                  ? 'Week'
                  : 'Month'}
            </button>
          ))}
        </div>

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
          className="gap-2 rounded-full bg-foreground px-5 text-background hover:bg-foreground/90"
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
