import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/icu/thresholds")({
  loader: async () => null,
});
