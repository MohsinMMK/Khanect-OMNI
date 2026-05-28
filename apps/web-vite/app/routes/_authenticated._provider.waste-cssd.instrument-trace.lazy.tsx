// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/instrument-trace")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Instrument Traceability</h1>
      <p className="text-muted-foreground mt-2">Instrument tracking and usage history.</p>
    </div>
  ),
});
