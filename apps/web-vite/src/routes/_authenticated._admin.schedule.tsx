import { createFileRoute } from "@tanstack/react-router";
import { adminScheduleWindowQuery } from "../lib/admin-table-queries";

export const Route = createFileRoute("/_authenticated/_admin/schedule")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(adminScheduleWindowQuery());
  },
});
