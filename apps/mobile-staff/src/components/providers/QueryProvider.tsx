import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../../lib/query-client';
import { ReactNode } from 'react';

/**
 * Wraps the module-level queryClient singleton in QueryClientProvider.
 *
 * The singleton lives in lib/query-client.ts so sync workers can
 * import it directly for cache invalidation after offline flush
 * (e.g., after WatermelonDB sync worker replaces tasks or alerts).
 */
export function QueryProvider({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
