'use client'

import { useMemo, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardHeader,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { DashboardStateCard } from './DashboardStateCard'
import type {
  AttentionFilter,
  AttentionItem,
  DashboardPreviewState,
} from './dashboard-fixtures'
import { attentionFilters } from './dashboard-fixtures'

type DashboardAttentionPanelProps = {
  items: AttentionItem[]
  previewState?: DashboardPreviewState
}

function getBadgeVariant(status: AttentionItem['status']): 'destructive' | 'secondary' | 'outline' {
  if (status === 'Critical') {
    return 'destructive'
  }

  if (status === 'Today') {
    return 'secondary'
  }

  return 'outline'
}

export function DashboardAttentionPanel({
  items,
  previewState = 'ready',
}: DashboardAttentionPanelProps) {
  const [activeFilter, setActiveFilter] = useState<AttentionFilter>('all')

  const filteredItems = useMemo(() => {
    if (activeFilter === 'all') {
      return items
    }

    return items.filter((item) => item.status === activeFilter)
  }, [activeFilter, items])

  if (previewState === 'loading') {
    return (
      <Card className="rounded-3xl border border-border shadow-soft lg:p-2">
        <CardHeader>
          <h2 className="text-xl font-semibold text-foreground">Needs attention</h2>
          <p className="text-sm text-muted-foreground">
            Focus here first, then move into the destination surfaces for execution.
          </p>
        </CardHeader>
        <CardContent aria-label="Loading attention items" className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={`attention-skeleton-${index}`} className="rounded-2xl border border-border bg-muted/20 p-4">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="mt-3 h-3 w-1/3" />
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  if (previewState === 'empty') {
    return (
      <DashboardStateCard
        className="rounded-3xl border border-border shadow-soft"
        title="Needs attention"
        description="No attention items need follow-up right now."
      />
    )
  }

  if (previewState === 'error') {
    return (
      <DashboardStateCard
        className="rounded-3xl border border-border shadow-soft"
        title="Dashboard preview unavailable"
        description="The attention queue preview could not be loaded."
        actionLabel="Retry preview"
      />
    )
  }

  return (
    <Card className="rounded-3xl border border-border shadow-soft lg:p-2">
      <CardHeader className="gap-3">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-semibold text-foreground">Needs attention</h2>
            <p className="text-sm text-muted-foreground">
              Focus here first, then move into the destination surfaces for execution.
            </p>
          </div>
          <ToggleGroup
            value={[activeFilter]}
            onValueChange={(values) => setActiveFilter((values[0] as AttentionFilter | undefined) ?? 'all')}
            variant="outline"
            size="sm"
            spacing={1}
          >
            {attentionFilters.map((filter) => (
              <ToggleGroupItem key={filter} value={filter}>
                {filter === 'all' ? 'All' : filter}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </CardHeader>
      <Separator />
      <CardContent className="flex flex-col gap-3 pt-6">
        {filteredItems.length === 0 ? (
          <DashboardStateCard
            title="No matching attention items"
            description="Try a different filter to see the remaining priorities."
            actionLabel="Show all"
            onAction={() => setActiveFilter('all')}
          />
        ) : (
          filteredItems.map((item) => (
            <div
              key={item.title}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/20 p-4 md:flex-row md:items-center md:justify-between"
            >
              <div className="flex flex-col gap-1">
                <p className="font-semibold text-foreground">{item.title}</p>
                <p className="text-sm text-muted-foreground">
                  {item.owner} - {item.due}
                </p>
              </div>
              <Badge variant={getBadgeVariant(item.status)}>{item.status}</Badge>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
