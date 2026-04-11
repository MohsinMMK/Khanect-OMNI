import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/_provider/provider_/settings")({
  loader: async ({ context }) => {
    // Minimal loader - just session data from context
    // Settings are loaded client-side
    return { session: context.session };
  },
});
