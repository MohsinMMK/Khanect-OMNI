/**
 * TanStack Start configuration.
 *
 * Note: JWT token injection for server functions is handled by jwtInterceptorMiddleware
 * in app/lib/server-fns/middleware/jwt-interceptor.ts. This is the official TanStack Start
 * pattern for adding auth headers to server function requests.
 *
 * Per the official middleware guide
 * (https://tanstack.com/start/latest/docs/framework/react/guide/middleware#csrf-middleware),
 * defining a custom `src/start.ts` suppresses the default CSRF auto-install.
 * We re-add it explicitly with the serverFn filter so same-origin protection
 * still applies to all RPC endpoints.
 */

import { createCsrfMiddleware, createStart } from "@tanstack/react-start";

/**
 * TanStack Start instance with explicit CSRF protection for server functions.
 */
export const startInstance = createStart(() => {
  return {
    requestMiddleware: [
      createCsrfMiddleware({
        filter: (ctx) => ctx.handlerType === "serverFn",
      }),
    ],
  };
});
