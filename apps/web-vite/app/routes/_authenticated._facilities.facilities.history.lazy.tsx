import { createLazyFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { facilitiesHistoryQueryOptions } from '@khanect/data-layer'
import { createWebRuntime } from '../lib/data-layer/runtime'
import { Clock, WarningCircle, CheckCircle } from '@phosphor-icons/react'

const webRuntime = createWebRuntime()

export const Route = createLazyFileRoute('/_authenticated/_facilities/facilities/history')({
  component: FacilitiesHistoryPage,
})

function FacilitiesHistoryPage() {
  const { data } = useSuspenseQuery(facilitiesHistoryQueryOptions(webRuntime))

  // Group items by date
  const groupedByDate = data.items.reduce((acc, item) => {
    const date = new Date(item.created_at).toLocaleDateString()
    if (!acc[date]) acc[date] = []
    acc[date].push(item)
    return acc
  }, {} as Record<string, typeof data.items>)

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">History</h1>
        <p className="text-muted-foreground mt-1">
          Completed jobs and tasks history
        </p>
      </div>

      {data.warning && (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 flex items-center gap-3">
          <WarningCircle className="h-5 w-5 text-yellow-600" />
          <p className="text-sm text-yellow-800">{data.warning}</p>
        </div>
      )}

      {data.items.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center">
          <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium">No history yet</h3>
          <p className="text-muted-foreground mt-2">
            Completed jobs will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedByDate).map(([date, items]) => (
            <div key={date} className="space-y-4">
              <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                {date}
              </h2>
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border bg-card p-6 shadow-sm"
                  >
                    <div className="flex items-start gap-4">
                      <div className="mt-1">
                        <CheckCircle className="h-5 w-5 text-green-600" weight="fill" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">{item.title}</h3>
                        {item.description && (
                          <p className="text-muted-foreground mt-1">{item.description}</p>
                        )}
                        <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="px-2 py-0.5 rounded bg-green-50 text-green-700">
                            completed
                          </span>
                          {item.priority && (
                            <span className={`px-2 py-0.5 rounded ${
                              item.priority === 'urgent'
                                ? 'bg-red-100 text-red-800'
                                : item.priority === 'high'
                                  ? 'bg-orange-100 text-orange-800'
                                  : item.priority === 'low'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-blue-100 text-blue-800'
                            }`}>
                              {item.priority}
                            </span>
                          )}
                          {item.due_at && (
                            <span>Due: {new Date(item.due_at).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
