import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth/unauthorized')({
  component: UnauthorizedPage,
})

function UnauthorizedPage() {
  const search = Route.useSearch() as { reason?: string; action?: string }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="mt-2 text-gray-600">
          You don't have permission to access this resource.
        </p>
        {search.reason && (
          <p className="mt-1 text-sm text-gray-500">
            Reason: {search.reason}
            {search.action && ` (action: ${search.action})`}
          </p>
        )}
        <div className="mt-6">
          <Link to="/" className="text-blue-600 hover:underline">
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
