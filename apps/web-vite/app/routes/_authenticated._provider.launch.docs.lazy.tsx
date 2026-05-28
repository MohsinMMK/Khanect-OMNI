// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/launch/docs")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Documentation</h1>
      <p className="text-muted-foreground mt-2">User guides, API docs, runbooks.</p>
    </div>
  ),
});
