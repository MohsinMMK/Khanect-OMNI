// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/clinical/radiology")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Radiology</h1>
      <p className="text-muted-foreground mt-2">Orders, scheduling, and reports.</p>
    </div>
  ),
});
