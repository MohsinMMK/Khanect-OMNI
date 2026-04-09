import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/_admin/dashboard")({
  // Skip SSR prefetch - load data client-side only
  // This bypasses the VPS -> Supabase connectivity issue
  loader: async () => {
    // Data will be fetched client-side by the dashboard component
    return null;
  },
});
