import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { wardsListQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { RouteErrorCard } from "../components/shell/error-components";

const webRuntime = createWebRuntime();

export const Route = createFileRoute("/_authenticated/_facilities/facilities_/beds")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(wardsListQueryOptions(webRuntime));
  },
  pendingComponent: ContentSkeleton,
  errorComponent: BedsRouteError,
  component: () => null,
});

function BedsRouteError({ error }: ErrorComponentProps) {
  return <RouteErrorCard title="Could not load beds" error={error} />;
}
