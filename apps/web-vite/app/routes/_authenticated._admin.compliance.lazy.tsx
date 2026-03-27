import { createLazyFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { complianceListQueryOptions } from '../lib/server-fns/compliance'
import { useTenantContext } from '../hooks/useTenantContext'

export const Route = createLazyFileRoute('/_authenticated/_admin/compliance')({
  component: CompliancePage,
})

function CompliancePage() {
  const { tenantId } = useTenantContext()
  const { data } = useSuspenseQuery(complianceListQueryOptions(tenantId))

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Compliance</h1>
        <p className="text-muted-foreground mt-1">
          Monitor DPDP and ABDM compliance
        </p>
      </div>

      {data.warning && (
        <div className="rounded-lg bg-yellow-50 p-4 text-yellow-800">
          {data.warning}
        </div>
      )}

      {data.items.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 shadow-sm">
          <div className="flex flex-col items-center justify-center text-center">
            <h3 className="text-lg font-semibold">No compliance items</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Compliance items will appear here.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border bg-card shadow-sm">
          <div className="divide-y">
            {data.items.map((item) => (
              <div key={item.id} className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-medium">{item.title}</h3>
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    item.status === 'compliant'
                      ? 'bg-green-100 text-green-800'
                      : item.status === 'non_compliant'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {item.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  {item.category}
                </p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Last checked: {new Date(item.lastChecked).toLocaleDateString()}</span>
                  <span>Due: {item.dueDate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
