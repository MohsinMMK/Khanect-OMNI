import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_auth/login")({
  // Component is lazy-loaded from _auth.login.lazy.tsx
});
