// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/publications")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Publications</h1>
      <p className="text-muted-foreground mt-2">Manage research publications and citations.</p>
    </div>
  ),
});
