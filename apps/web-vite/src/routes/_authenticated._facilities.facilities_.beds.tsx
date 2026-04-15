import { createFileRoute } from "@tanstack/react-router";
import { wardsListQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { RouteErrorComponent } from "../lib/observability";

const webRuntime = createWebRuntime();

export const Route = createFileRoute("/_authenticated/_facilities/facilities_/beds")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(wardsListQueryOptions(webRuntime));
  },
  pendingComponent: ContentSkeleton,
  errorComponent: RouteErrorComponent,
  component: () => null,
});
