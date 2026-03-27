import { createLazyFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { facilitiesJobsQueryOptions } from '@khanect/data-layer'
import { createWebRuntime } from '../lib/data-layer/runtime'
import { ClipboardText, WarningCircle } from '@phosphor-icons/react'

const webRuntime = createWebRuntime()

export const Route = createLazyFileRoute('/_authenticated/_facilities/facilities')({
  component: FacilitiesJobsPage,
})

function FacilitiesJobsPage() {
  const { data } = useSuspenseQuery(facilitiesJobsQueryOptions(webRuntime))

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My Jobs</h1>
        <p className="text-muted-foreground mt-1">
          Manage your housekeeping, maintenance, and security tasks
        </p>
      </div>

      {data.warning && (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 flex items-center gap-3">
          <WarningCircle className="h-5 w-5 text-yellow-600" />
          <p className="text-sm text-yellow-800">{data.warning}</p>
        </div>
      )}

      {data.jobs.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center">
          <ClipboardText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium">No jobs assigned</h3>
          <p className="text-muted-foreground mt-2">
            You don&apos;t have any active jobs at the moment.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {data.jobs.map((job) => (
            <div
              key={job.id}
              className="rounded-xl border bg-card p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{job.title}</h3>
                  {job.description && (
                    <p className="text-muted-foreground mt-1">{job.description}</p>
                  )}
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    job.priority === 'urgent'
                      ? 'bg-red-100 text-red-800'
                      : job.priority === 'high'
                        ? 'bg-orange-100 text-orange-800'
                        : job.priority === 'low'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {job.priority}
                </span>
              </div>
              <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                <span
                  className={`px-2 py-0.5 rounded ${
                    job.status === 'completed'
                      ? 'bg-green-50 text-green-700'
                      : job.status === 'in_progress'
                        ? 'bg-blue-50 text-blue-700'
                        : job.status === 'overdue'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-gray-50 text-gray-700'
                  }`}
                >
                  {job.status.replace('_', ' ')}
                </span>
                {job.due_at && (
                  <span>Due: {new Date(job.due_at).toLocaleDateString()}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
