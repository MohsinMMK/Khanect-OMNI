import { createFileRoute } from "@tanstack/react-router";

// Non-critical form code lives in .lazy.tsx per TanStack Router code-splitting.
export const Route = createFileRoute("/_authenticated/_admin/patients/new")({});
