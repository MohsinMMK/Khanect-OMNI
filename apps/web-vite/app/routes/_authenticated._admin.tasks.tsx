import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/_admin/tasks")({
  loader: async () => {
    return null;
  },
});
