import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/_admin/compliance/audit-logs")({
  loader: async () => {
    return null;
  },
});
