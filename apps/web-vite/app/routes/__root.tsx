import {
  Outlet,
  createRootRoute,
  HeadContent,
  Scripts,
} from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { TanStackRouterDevtools } from '@tanstack/router-devtools'
import { QueryClientProvider } from '@tanstack/react-query'
import { createDataLayerQueryClient } from '@khanect/data-layer'
import { RootErrorComponent, NotFoundComponent } from '../components/shell/error-components'

// Singleton QueryClient shared across the entire web-vite surface.
// createDataLayerQueryClient() applies project-standard staleTime and gcTime.
export const queryClient = createDataLayerQueryClient()

// Register queryClient in router context for use in route loaders
declare module '@tanstack/react-router' {
  interface Register {
    routeContext: {
      queryClient: typeof queryClient
    }
  }
}

export const Route = createRootRoute({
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
  }),
  component: RootComponent,
  errorComponent: RootErrorComponent,
  notFoundComponent: NotFoundComponent,
  beforeLoad: () => {
    return { queryClient }
  },
})

function RootComponent() {
  return (
    <RootDocument>
      <QueryClientProvider client={queryClient}>
        <Outlet />
        <TanStackRouterDevtools />
      </QueryClientProvider>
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
