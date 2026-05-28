// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/clinical/nursing")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Nursing Documentation</h1>
      <p className="text-muted-foreground mt-2">MAR, intake/output, shift notes.</p>
    </div>
  ),
});
