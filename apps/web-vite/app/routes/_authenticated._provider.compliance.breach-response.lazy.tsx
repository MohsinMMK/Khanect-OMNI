// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/compliance/breach-response")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Breach Response</h1>
      <p className="text-muted-foreground mt-2">Manage data breach responses.</p>
    </div>
  ),
});
