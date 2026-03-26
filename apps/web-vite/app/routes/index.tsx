import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: HomeComponent,
})

function HomeComponent() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui' }}>
      <h1>🏥 Khanect OMNI Health</h1>
      <p>Vite + TanStack Router is running!</p>
      <p>Phase 1: Foundation ✓</p>
    </div>
  )
}
