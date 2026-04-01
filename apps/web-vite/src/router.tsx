import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { routeTree } from "../app/routeTree.gen";
import { queryClient } from "../app/routes/__root";

export function getRouter() {
  return createTanStackRouter({
    routeTree,
    scrollRestoration: true,
    context: {
      queryClient,
    },
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
