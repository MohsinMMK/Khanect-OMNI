// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/compliance/jci")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">JCI Documentation</h1>
      <p className="text-muted-foreground mt-2">Manage JCI compliance documentation.</p>
    </div>
  ),
});
