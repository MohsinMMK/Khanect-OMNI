import { createLazyFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { facilitiesAlertsQueryOptions } from '@khanect/data-layer'
import { createWebRuntime } from '../lib/data-layer/runtime'
import { Warning, WarningCircle, CheckCircle, Info } from '@phosphor-icons/react'

const webRuntime = createWebRuntime()

export const Route = createLazyFileRoute('/_authenticated/_facilities/facilities/alerts')({
  component: FacilitiesAlertsPage,
})

function FacilitiesAlertsPage() {
  const { data } = useSuspenseQuery(facilitiesAlertsQueryOptions(webRuntime))

  const severityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <Warning className="h-5 w-5 text-red-600" weight="fill" />
      case 'warning':
        return <WarningCircle className="h-5 w-5 text-orange-600" weight="fill" />
      default:
        return <Info className="h-5 w-5 text-blue-600" weight="fill" />
    }
  }

  const severityClass = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'border-red-200 bg-red-50'
      case 'warning':
        return 'border-orange-200 bg-orange-50'
      default:
        return 'border-blue-200 bg-blue-50'
    }
  }

  const unresolvedAlerts = data.alerts.filter((a) => !a.resolved)
  const resolvedAlerts = data.alerts.filter((a) => a.resolved)

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Alerts</h1>
        <p className="text-muted-foreground mt-1">
          Priority notifications and warnings for facilities staff
        </p>
      </div>

      {data.warning && (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 flex items-center gap-3">
          <WarningCircle className="h-5 w-5 text-yellow-600" />
          <p className="text-sm text-yellow-800">{data.warning}</p>
        </div>
      )}

      {unresolvedAlerts.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-medium flex items-center gap-2">
            <Warning className="h-5 w-5 text-red-600" />
            Active Alerts ({unresolvedAlerts.length})
          </h2>
          {unresolvedAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`rounded-xl border p-6 shadow-sm ${severityClass(alert.severity)}`}
            >
              <div className="flex items-start gap-4">
                {severityIcon(alert.severity)}
                <div className="flex-1">
                  <h3 className="font-semibold">{alert.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Created: {new Date(alert.created_at).toLocaleString()}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    alert.severity === 'critical'
                      ? 'bg-red-100 text-red-800'
                      : alert.severity === 'warning'
                        ? 'bg-orange-100 text-orange-800'
                        : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {alert.severity}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {resolvedAlerts.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-medium flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            Resolved ({resolvedAlerts.length})
          </h2>
          {resolvedAlerts.map((alert) => (
            <div
              key={alert.id}
              className="rounded-xl border bg-muted/30 p-6 opacity-75"
            >
              <div className="flex items-center gap-4">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <div className="flex-1">
                  <h3 className="font-medium">{alert.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    Created: {new Date(alert.created_at).toLocaleString()}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Resolved
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {data.alerts.length === 0 && (
        <div className="rounded-xl border bg-card p-12 text-center">
          <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium">All Clear</h3>
          <p className="text-muted-foreground mt-2">
            No active alerts at the moment.
          </p>
        </div>
      )}
    </div>
  )
}
