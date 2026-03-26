import { createFileRoute } from '@tanstack/react-router'
import { listScheduleWindowServerFn } from '../lib/server-fns/schedule'

export const Route = createFileRoute('/_authenticated/dashboard')({
  loader: async () => {
    // Load schedule events for today's window.
    // Tenant context is resolved server-side via tenantFunctionMiddleware —
    // the client does not supply a tenantId.
    const now = new Date()
    const dayStart = new Date(now)
    dayStart.setHours(0, 0, 0, 0)
    const dayEnd = new Date(now)
    dayEnd.setHours(23, 59, 59, 999)

    const scheduleResult = await listScheduleWindowServerFn({
      data: {
        from: dayStart.toISOString(),
        to: dayEnd.toISOString(),
      },
    })

    return { scheduleResult }
  },
  component: DashboardComponent,
})

function DashboardComponent() {
  const { scheduleResult } = Route.useLoaderData()

  return (
    <div>
      <h3>Dashboard</h3>
      <p>Protected route with TanStack Router + real schedule data.</p>
      {scheduleResult.warning && (
        <p style={{ color: 'orange' }}>{scheduleResult.warning}</p>
      )}
      <p>Schedule events today: {scheduleResult.events.length}</p>
    </div>
  )
}
