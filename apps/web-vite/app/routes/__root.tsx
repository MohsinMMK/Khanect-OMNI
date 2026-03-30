import {
  Outlet,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
  useRouterState,
} from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { QueryClientProvider } from '@tanstack/react-query'
import { createDataLayerQueryClient } from '@khanect/data-layer'
import { RootErrorComponent, NotFoundComponent } from '../components/shell/error-components'
import { ErrorBoundary, observeWebVitals } from '../lib/observability'
import { getRuntimeConfig, RuntimeConfig } from '../lib/config/runtime'
import {
  canRenderWithoutRuntimeConfig,
  hasRequiredRuntimeConfig,
} from '../lib/config/route-access'

// Initialize performance monitoring
if (typeof window !== 'undefined') {
  observeWebVitals()
}

// Singleton QueryClient shared across the entire web-vite surface.
// createDataLayerQueryClient() applies project-standard staleTime and gcTime.
export const queryClient = createDataLayerQueryClient()

export interface RouterAppContext {
  queryClient: typeof queryClient
  runtimeConfig?: RuntimeConfig
}

export const Route = createRootRouteWithContext<RouterAppContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Khanect OMNI Health',
      },
    ],
    scripts: import.meta.env.DEV
      ? [
          {
            type: 'module',
            src: '/@id/virtual:tanstack-start-client-entry',
          },
        ]
      : [],
  }),
  component: RootComponent,
  errorComponent: RootErrorComponent,
  notFoundComponent: NotFoundComponent,
  // Load runtime config before rendering
  beforeLoad: async () => {
    const runtimeConfig = await getRuntimeConfig()
    return { runtimeConfig }
  },
})

function RootComponent() {
  const { runtimeConfig } = Route.useRouteContext()
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const hasConfig = hasRequiredRuntimeConfig(runtimeConfig)
  const allowRouteWithoutConfig = canRenderWithoutRuntimeConfig(pathname)

  if (!hasConfig && !allowRouteWithoutConfig) {
    return (
      <html lang="en">
        <head>
          <HeadContent />
        </head>
        <body>
          <div style={{ padding: '2rem', textAlign: 'center' }}>
            <h1>Configuration Error</h1>
            <p>Failed to load application configuration.</p>
            <p>Please refresh the page or contact support.</p>
          </div>
          <Scripts />
        </body>
      </html>
    )
  }
  
  return (
    <RootDocument>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          {!hasConfig ? <RuntimeConfigWarning /> : null}
          <Outlet />
          <TanStackRouterDevtools />
        </QueryClientProvider>
      </ErrorBoundary>
    </RootDocument>
  )
}

function RuntimeConfigWarning() {
  return (
    <div className="border-b border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-900">
      Local auth configuration is missing. The login UI is available, but sign-in
      requires valid Supabase env values in <code>.env.local</code>.
    </div>
  )
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
