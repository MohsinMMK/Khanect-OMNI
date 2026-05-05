import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/_admin/compliance/anonymization")({
  loader: async () => {
    return null;
  },
});
