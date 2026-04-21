import React, { ReactElement, Suspense } from "react";
import { render, RenderOptions, RenderResult } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { userEvent } from "@testing-library/user-event";

/**
 * Create a test QueryClient with sensible defaults for testing.
 * Disables retries and sets gcTime to Infinity for stable tests.
 */
export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: Infinity,
        staleTime: 0,
        refetchOnWindowFocus: false,
      },
    },
  });
}

interface ProvidersWrapperProps {
  children: React.ReactNode;
  queryClient?: QueryClient;
}

function TestFallback(): ReactElement {
  return <div data-testid="suspense-fallback">Loading...</div>;
}

/**
 * Wraps children with all necessary providers for testing.
 * Includes QueryClientProvider and a Suspense boundary for
 * components that use useSuspenseQuery.
 */
function AllProviders({ children, queryClient }: ProvidersWrapperProps): ReactElement {
  const client = queryClient ?? createTestQueryClient();
  return (
    <QueryClientProvider client={client}>
      <Suspense fallback={<TestFallback />}>{children}</Suspense>
    </QueryClientProvider>
  );
}

/**
 * Custom render function that wraps components with necessary providers.
 *
 * @example
 * const { getByText } = renderWithProviders(<MyComponent />)
 * const button = getByText('Click me')
 * await user.click(button)
 */
export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, "wrapper"> & { queryClient?: QueryClient },
): RenderResult & { user: ReturnType<typeof userEvent.setup> } {
  const { queryClient, ...renderOptions } = options ?? {};

  const user = userEvent.setup();

  const result = render(ui, {
    wrapper: ({ children }) => <AllProviders queryClient={queryClient}>{children}</AllProviders>,
    ...renderOptions,
  });

  return { ...result, user };
}

// Re-export testing library utilities for convenience
export { screen, waitFor, within } from "@testing-library/react";
export { userEvent };
