import { createFileRoute } from "@tanstack/react-router";
import { parseLoginSearch } from "../lib/auth/login-notices";

export const Route = createFileRoute("/_auth/login")({
  validateSearch: parseLoginSearch,
  // Component is lazy-loaded from _auth.login.lazy.tsx
});
