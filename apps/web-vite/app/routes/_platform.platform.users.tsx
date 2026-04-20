import { createFileRoute } from "@tanstack/react-router";
import { platformUsersQueryOptions } from "../lib/server-fns/platform";

const DEFAULT_USERS_INPUT = {
  limit: 25,
  offset: 0,
  sortBy: "fullName" as const,
  sortDirection: "asc" as const,
};

export const Route = createFileRoute("/_platform/platform/users")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(platformUsersQueryOptions(DEFAULT_USERS_INPUT));
  },
  component: () => null,
});
