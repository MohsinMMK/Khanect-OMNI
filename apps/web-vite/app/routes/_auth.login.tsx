import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth/login')({
  component: LoginComponent,
})

function LoginComponent() {
  return (
    <div>
      <h3>Login Page</h3>
      <p>TanStack Router auth route working!</p>
    </div>
  )
}
