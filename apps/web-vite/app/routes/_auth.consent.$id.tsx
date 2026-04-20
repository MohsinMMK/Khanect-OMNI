import { createFileRoute } from "@tanstack/react-router";
import * as v from "valibot";

export const Route = createFileRoute("/_auth/consent/$id")({
  parseParams: (params) => ({
    id: v.parse(v.pipe(v.string(), v.uuid()), (params as { id: string }).id),
  }),
  // Component is lazy-loaded from _auth.consent.$id.lazy.tsx
});
