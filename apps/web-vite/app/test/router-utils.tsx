import { ComponentType } from "react";
import {
  createRouter,
  createRootRoute,
  createRoute,
  RouterProvider,
  Outlet,
  createMemoryHistory,
} from "@tanstack/react-router";

const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => <div data-testid="index-route">Home</div>,
});

const testRouteTree = rootRoute.addChildren([indexRoute]);

export function createTestRouter(initialLocation = "/") {
  return createRouter({
    routeTree: testRouteTree,
    history: createMemoryHistory({
      initialEntries: [initialLocation],
    }),
    context: {},
  });
}

/**
 * Render a component inside a TanStack Router test route.
 * Use this for components that depend on router hooks (useRouterState, Link, etc.).
 */
export function createTestRouteTree(Component: ComponentType) {
  const testRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/test",
    component: Component as unknown as () => React.ReactElement,
  });
  return rootRoute.addChildren([indexRoute, testRoute]);
}

export { RouterProvider, createMemoryHistory };
