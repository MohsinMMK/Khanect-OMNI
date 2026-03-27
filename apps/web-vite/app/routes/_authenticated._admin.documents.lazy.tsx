import { createLazyFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { documentsListQueryOptions } from '../lib/server-fns/documents'
import { useTenantContext } from '../hooks/useTenantContext'

export const Route = createLazyFileRoute('/_authenticated/_admin/documents')({
  component: DocumentsPage,
})

function DocumentsPage() {
  const { tenantId } = useTenantContext()
  const { data } = useSuspenseQuery(documentsListQueryOptions(tenantId))

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Documents</h1>
        <p className="text-muted-foreground mt-1">
          Manage patient and staff documents
        </p>
      </div>

      {data.warning && (
        <div className="rounded-lg bg-yellow-50 p-4 text-yellow-800">
          {data.warning}
        </div>
      )}

      {data.documents.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 shadow-sm">
          <div className="flex flex-col items-center justify-center text-center">
            <h3 className="text-lg font-semibold">No documents</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Documents will appear here.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border bg-card shadow-sm">
          <div className="divide-y">
            {data.documents.map((doc) => (
              <div key={doc.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">{doc.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Uploaded by {doc.uploadedBy} on {new Date(doc.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">{formatFileSize(doc.sizeBytes)}</p>
                  <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-muted">
                    {doc.type}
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
