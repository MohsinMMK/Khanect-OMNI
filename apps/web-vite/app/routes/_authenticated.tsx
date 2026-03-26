import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async () => {
    // Mock auth check - will be replaced with real auth
    const isAuthenticated = true
    if (!isAuthenticated) {
      throw redirect({ to: '/login' })
    }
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
