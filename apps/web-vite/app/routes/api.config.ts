import { createFileRoute } from "@tanstack/react-router";
import { buildRuntimeConfigFromEnv } from "../lib/config/runtime-shared";

export const Route = createFileRoute("/api/config")({
  server: {
    handlers: {
      GET: async () => {
        const config = buildRuntimeConfigFromEnv({
          ...process.env,
          NODE_ENV: import.meta.env.MODE,
          VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
          VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
          VITE_API_URL: import.meta.env.VITE_API_URL,
          VITE_SITE_URL: import.meta.env.VITE_SITE_URL,
          VITE_LIVEKIT_URL: import.meta.env.VITE_LIVEKIT_URL,
          VITE_LIVEKIT_WS_URL: import.meta.env.VITE_LIVEKIT_WS_URL,
        });
        return Response.json(config);
      },
    },
  },
});
