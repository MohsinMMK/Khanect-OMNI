import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { routeTree } from "../app/routeTree.gen";
import { queryClient } from "../app/routes/__root";
import { ContentSkeleton } from "../app/components/shell/ContentSkeleton";

export function getRouter() {
  return createTanStackRouter({
    routeTree,
    scrollRestoration: true,
    context: {
      queryClient,
    },
    defaultPreload: "intent",
    defaultPreloadStaleTime: 30_000,
    defaultPendingMs: 400,
    defaultPendingMinMs: 200,
    defaultPendingComponent: ContentSkeleton,
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
