import { createFileRoute, Outlet } from '@tanstack/react-router'
import { getTenantSessionServerFn } from '../lib/server-fns/tenant'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async () => {
    // Resolve the authenticated tenant session on the server.
    // getTenantSessionServerFn throws a redirect to /login when the user
    // is not authenticated — no mock auth remains here.
    const session = await getTenantSessionServerFn()
    return { session }
  },
  component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
  return (
    <div style={{ padding: '2rem' }}>
      <nav style={{ marginBottom: '1rem' }}>
        <a href="/">Home</a> | <a href="/dashboard">Dashboard</a>
      </nav>
      <Outlet />
    </div>
  )
}
