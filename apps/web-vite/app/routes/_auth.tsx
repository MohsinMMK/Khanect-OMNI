import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth')({
  component: AuthLayout,
})

function AuthLayout() {
  return (
    <div style={{ padding: '2rem' }}>
      <h2>Authentication</h2>
      <Outlet />
    </div>
  )
}
