import { createDataLayerQueryClient } from "@khanect/data-layer";

/**
 * Singleton QueryClient shared across the entire web-vite surface.
 * createDataLayerQueryClient() applies project-standard staleTime and gcTime.
 *
 * Kept outside route files to avoid non-route → route imports,
 * which can cause issues with TanStack Router's code splitting.
 */
export const queryClient = createDataLayerQueryClient();
