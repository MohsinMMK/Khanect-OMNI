'use client'

import { useState } from 'react'
import { 
  AlertTriangle, 
  TestTube, 
  Pill, 
  X,
  BellRing,
  ChevronRight
} from '@/components/icons/phosphor'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface AlertItem {
  id: string
  type: 'critical' | 'lab' | 'medication' | 'general'
  title: string
  message: string
  patientName?: string
  timestamp: string
  acknowledged?: boolean
}

interface SmartAlertsProps {
  alerts: AlertItem[]
  onDismiss?: (alertId: string) => void
  onViewAll?: () => void
}

const alertTypeConfig = {
  critical: {
    icon: AlertTriangle,
    bg: 'bg-destructive/10',
    iconBg: 'bg-destructive/20',
    iconColor: 'text-destructive',
    border: 'border-l-destructive',
  },
  lab: {
    icon: TestTube,
    bg: 'bg-muted',
    iconBg: 'bg-secondary',
    iconColor: 'text-secondary-foreground',
    border: 'border-l-accent',
  },
  medication: {
    icon: Pill,
    bg: 'bg-secondary/70',
    iconBg: 'bg-secondary',
    iconColor: 'text-secondary-foreground',
    border: 'border-l-accent',
  },
  general: {
    icon: BellRing,
    bg: 'bg-muted',
    iconBg: 'bg-secondary',
    iconColor: 'text-muted-foreground',
    border: 'border-l-border',
  },
}

export function SmartAlerts({ alerts, onDismiss, onViewAll }: SmartAlertsProps) {
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set())

  const handleDismiss = (alertId: string) => {
    setDismissedAlerts(prev => new Set(prev).add(alertId))
    onDismiss?.(alertId)
  }

  const visibleAlerts = alerts.filter(
    alert => !dismissedAlerts.has(alert.id) && !alert.acknowledged
  )

  const criticalCount = visibleAlerts.filter(a => a.type === 'critical').length

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <BellRing className="h-4 w-4" />
            Smart Alerts
            {criticalCount > 0 && (
              <span className="px-2 py-1 text-xs bg-destructive text-destructive-foreground rounded-full animate-pulse">
                {criticalCount} critical
              </span>
            )}
          </CardTitle>
          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
            >
              View All
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {visibleAlerts.length === 0 ? (
          <div className="text-center py-4">
            <BellRing className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
            <p className="text-sm text-muted-foreground">No active alerts</p>
          </div>
        ) : (
          visibleAlerts.map((alert) => {
            const config = alertTypeConfig[alert.type]
            const Icon = config.icon

            return (
              <div
                key={alert.id}
                className={cn(
                  'relative flex gap-3 p-3 rounded-lg border-l-4 transition-all',
                  config.bg,
                  config.border,
                  alert.type === 'critical' && 'animate-pulse'
                )}
              >
                {/* Alert Icon */}
                <div className={cn(
                  'flex-shrink-0 h-8 w-8 rounded-lg flex items-center justify-center',
                  config.iconBg
                )}>
                  <Icon className={cn('h-4 w-4', config.iconColor)} />
                </div>

                {/* Alert Content */}
                <div className="flex-1 min-w-0 pr-6">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium">{alert.title}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {alert.message}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    {alert.patientName && (
                      <span className="text-[10px] px-2 py-1 bg-card rounded border border-border text-foreground/70">
                        {alert.patientName}
                      </span>
                    )}
                    <span className="text-[10px] text-muted-foreground">
                      {formatTimestamp(alert.timestamp)}
                    </span>
                  </div>
                </div>

                {/* Dismiss Button */}
                <button
                  type="button"
                  onClick={() => handleDismiss(alert.id)}
                  className="absolute top-2 right-2 p-1 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Dismiss alert"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}
