import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/_admin/alert-rules")({
  loader: async () => {
    return null;
  },
  component: () => null,
});
