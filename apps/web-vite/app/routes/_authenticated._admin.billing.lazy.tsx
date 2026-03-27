import { createLazyFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { billingListQueryOptions } from '../lib/server-fns/billing'
import { useTenantContext } from '../hooks/useTenantContext'

export const Route = createLazyFileRoute('/_authenticated/_admin/billing')({
  component: BillingPage,
})

function BillingPage() {
  const { tenantId } = useTenantContext()
  const { data } = useSuspenseQuery(billingListQueryOptions(tenantId))

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Billing</h1>
        <p className="text-muted-foreground mt-1">
          Manage invoices and payments
        </p>
      </div>

      {data.warning && (
        <div className="rounded-lg bg-yellow-50 p-4 text-yellow-800">
          {data.warning}
        </div>
      )}

      {data.records.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 shadow-sm">
          <div className="flex flex-col items-center justify-center text-center">
            <h3 className="text-lg font-semibold">No billing records</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Billing records will appear here.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border bg-card shadow-sm">
          <div className="divide-y">
            {data.records.map((record) => (
              <div key={record.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">{record.patientName}</p>
                  <p className="text-sm text-muted-foreground">
                    {record.description ?? 'No description'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">₹{record.amount.toFixed(2)}</p>
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    record.status === 'paid'
                      ? 'bg-green-100 text-green-800'
                      : record.status === 'overdue'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {record.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
