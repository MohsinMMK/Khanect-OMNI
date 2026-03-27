import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { getTenantSessionServerFn } from '../lib/server-fns/tenant'
import { PlatformSkeleton } from '../components/shell/skeletons'
import { PlatformShell } from '../components/shell/PlatformShell'

// Extend the router context to include session for platform routes
declare module '@tanstack/react-router' {
  interface Register {
    routeContext: {
      session: {
        profile: {
          isSuperAdmin: boolean
        }
      }
    }
  }
}

export const Route = createFileRoute('/_platform')({
  beforeLoad: async () => {
    try {
      const session = await getTenantSessionServerFn()
      if (!session.profile.isSuperAdmin) {
        throw redirect({ to: '/login' })
      }
      return { session }
    } catch (error) {
      if (error && typeof error === 'object' && 'to' in error) {
        throw error
      }
      throw redirect({ to: '/login' })
    }
  },
  pendingComponent: PlatformSkeleton,
  pendingMs: 200,
  component: PlatformLayout,
})

function PlatformLayout() {
  return (
    <PlatformShell>
      <Outlet />
    </PlatformShell>
  )
}
