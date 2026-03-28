import {
  Outlet,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { QueryClientProvider } from '@tanstack/react-query'
import { createDataLayerQueryClient } from '@khanect/data-layer'
import { RootErrorComponent, NotFoundComponent } from '../components/shell/error-components'
import { ErrorBoundary, observeWebVitals } from '../lib/observability'

// Initialize performance monitoring
if (typeof window !== 'undefined') {
  observeWebVitals()
}

// Singleton QueryClient shared across the entire web-vite surface.
// createDataLayerQueryClient() applies project-standard staleTime and gcTime.
export const queryClient = createDataLayerQueryClient()

export interface RouterAppContext {
  queryClient: typeof queryClient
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
})

function RootComponent() {
  return (
    <RootDocument>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <Outlet />
          <TanStackRouterDevtools />
        </QueryClientProvider>
      </ErrorBoundary>
    </RootDocument>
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
