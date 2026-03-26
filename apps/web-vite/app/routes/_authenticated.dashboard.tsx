import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/dashboard')({
  component: DashboardComponent,
})

function DashboardComponent() {
  return (
    <div>
      <h3>Dashboard</h3>
      <p>Protected route with TanStack Router!</p>
    </div>
  )
}
