import { createFileRoute } from "@tanstack/react-router";
import { buildRuntimeConfigFromEnv } from "../lib/config/runtime-shared";

export const Route = createFileRoute("/api/config")({
  server: {
    handlers: {
      GET: async () => {
        const config = buildRuntimeConfigFromEnv();
        return Response.json(config);
      },
    },
  },
});
