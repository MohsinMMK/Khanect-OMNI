import React from "react";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useRouterState,
} from "@tanstack/react-router";

import { QueryClientProvider } from "@tanstack/react-query";

const TanStackRouterDevtools = import.meta.env.DEV
  ? React.lazy(() =>
      import("@tanstack/react-router-devtools").then((m) => ({
        default: m.TanStackRouterDevtools,
      })),
    )
  : () => null;
import { createDataLayerQueryClient } from "@khanect/data-layer";
import { RootErrorComponent, NotFoundComponent } from "../components/shell/error-components";
import { ErrorBoundary, observeWebVitals } from "../lib/observability";
import { getRuntimeConfig, RuntimeConfig } from "../lib/config/runtime";
import {
  canRenderWithoutRuntimeConfig,
  hasRequiredRuntimeConfig,
} from "../lib/config/route-access";
import { Alert, AlertDescription, AlertTitle } from "@khanect/ui";
import { ThemeProvider } from "../lib/theme";

// Initialize performance monitoring
if (typeof window !== "undefined") {
  observeWebVitals();
}

// Singleton QueryClient shared across the entire web-vite surface.
// createDataLayerQueryClient() applies project-standard staleTime and gcTime.
export const queryClient = createDataLayerQueryClient();

export interface RouterAppContext {
  queryClient: typeof queryClient;
  runtimeConfig?: RuntimeConfig;
}

export const Route = createRootRouteWithContext<RouterAppContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "Khanect OMNI Health",
      },
    ],
    links: [
      { rel: "dns-prefetch", href: "https://db.khanect.com" },
      { rel: "preconnect", href: "https://db.khanect.com", crossOrigin: "anonymous" },
    ],
    scripts: [
      {
        type: "text/javascript",
        children: `
          (function() {
            try {
              const stored = localStorage.getItem('khanect-theme');
              if (stored) {
                const parsed = JSON.parse(stored);
                if (parsed.accent) document.documentElement.setAttribute('data-theme', parsed.accent);
                if (parsed.isDark) document.documentElement.classList.add('dark');
              } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                document.documentElement.classList.add('dark');
              }
            } catch (e) {
              console.error("[theme] Failed to parse stored theme:", e);
            }
          })();
        `,
      },
    ],
  }),
  component: RootComponent,
  errorComponent: RootErrorComponent,
  notFoundComponent: NotFoundComponent,
  // Load runtime config before rendering
  beforeLoad: async () => {
    const runtimeConfig = await getRuntimeConfig();
    return { runtimeConfig };
  },
});

function RootComponent() {
  const { runtimeConfig } = Route.useRouteContext();
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const hasConfig = hasRequiredRuntimeConfig(runtimeConfig);
  const allowRouteWithoutConfig = canRenderWithoutRuntimeConfig(pathname);

  if (!hasConfig && !allowRouteWithoutConfig) {
    return (
      <html lang="en">
        <head>
          <HeadContent />
        </head>
        <body>
          <div className="flex min-h-screen items-center justify-center bg-background p-4 text-center">
            <div className="max-w-md">
              <h1 className="text-xl font-semibold">Configuration Error</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Failed to load application configuration.
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Please refresh the page or contact support.
              </p>
            </div>
          </div>
          <Scripts />
        </body>
      </html>
    );
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <ThemeProvider>
          <div className="min-h-screen bg-background text-foreground">
            <ErrorBoundary>
              <QueryClientProvider client={queryClient}>
                {!hasConfig ? <RuntimeConfigWarning /> : null}
                <Outlet />
                <React.Suspense>
                  <TanStackRouterDevtools />
                </React.Suspense>
              </QueryClientProvider>
            </ErrorBoundary>
          </div>
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}

function RuntimeConfigWarning() {
  return (
    <Alert>
      <AlertTitle>Local auth configuration is missing</AlertTitle>
      <AlertDescription>
        The login UI is available, but sign-in requires valid Supabase env values in{" "}
        <code>.env.local</code>.
      </AlertDescription>
    </Alert>
  );
}
