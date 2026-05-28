// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/trauma-workflows")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Trauma Workflows</h1>
      <p className="text-muted-foreground mt-2">Manage trauma workflows and protocols.</p>
    </div>
  ),
});
