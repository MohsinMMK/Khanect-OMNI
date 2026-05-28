// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/diagnostics/nuclear-medicine")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Nuclear medicine</h1>
      <p className="text-muted-foreground mt-2">Diagnostics domain.</p>
    </div>
  ),
});
