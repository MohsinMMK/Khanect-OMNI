// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/pediatrics/growth-charts")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Growth charts</h1>
      <p className="text-muted-foreground mt-2">Pediatrics domain.</p>
    </div>
  ),
});
