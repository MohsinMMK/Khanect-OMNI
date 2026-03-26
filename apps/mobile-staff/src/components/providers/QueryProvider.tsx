import { QueryClientProvider } from '@tanstack/react-query';
import { createDataLayerQueryClient } from '@khanect/data-layer';
import { ReactNode, useState } from 'react';

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => createDataLayerQueryClient());
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
