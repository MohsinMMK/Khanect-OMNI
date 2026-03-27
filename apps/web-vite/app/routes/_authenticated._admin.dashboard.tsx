import { createFileRoute } from '@tanstack/react-router'
import { useMemo } from 'react'
import { useTenantSessionQuery, useScheduleWindowQuery } from '@khanect/data-layer'
import { createWebRuntime } from '../lib/data-layer/runtime'

// Singleton runtime: created once, shared across hook calls in this module.
const webRuntime = createWebRuntime()

export const Route = createFileRoute('/_authenticated/_admin/dashboard')({
  component: DashboardComponent,
})

function DashboardComponent() {
  const { data: session, isLoading: sessionLoading } = useTenantSessionQuery(webRuntime)

  const todayWindow = useMemo(() => {
    const now = new Date()
    const dayStart = new Date(now)
    dayStart.setHours(0, 0, 0, 0)
    const dayEnd = new Date(now)
    dayEnd.setHours(23, 59, 59, 999)
    return { from: dayStart.toISOString(), to: dayEnd.toISOString() }
  }, [])

  const { data: scheduleResult, isLoading: scheduleLoading } = useScheduleWindowQuery(
    webRuntime,
    todayWindow,
  )

  if (sessionLoading || scheduleLoading) {
    return (
      <div>
        <h3>Dashboard</h3>
        <p>Loading…</p>
      </div>
    )
  }

  return (
    <div>
      <h3>Dashboard</h3>
      {session && (
        <p>
          Tenant: <strong>{session.tenant.name}</strong> — Role: {session.profile.role}
        </p>
      )}
      {scheduleResult?.warning && (
        <p style={{ color: 'orange' }}>{scheduleResult.warning}</p>
      )}
      <p>Schedule events today: {scheduleResult?.events.length ?? 0}</p>
    </div>
  )
}
