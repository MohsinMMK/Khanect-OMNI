/**
 * TanStack Start configuration.
 *
 * Note: JWT token injection for server functions is handled by jwtInterceptorMiddleware
 * in app/lib/server-fns/middleware/jwt-interceptor.ts. This is the official TanStack Start
 * pattern for adding auth headers to server function requests.
 */

import { createStart } from "@tanstack/react-start";

/**
 * TanStack Start instance with default configuration.
 */
export const startInstance = createStart(() => {
  return {};
});
