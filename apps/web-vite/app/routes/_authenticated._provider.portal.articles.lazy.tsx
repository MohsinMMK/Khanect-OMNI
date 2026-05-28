// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/articles")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Health Articles</h1>
      <p className="text-muted-foreground mt-2">Patient-facing health articles.</p>
    </div>
  ),
});
