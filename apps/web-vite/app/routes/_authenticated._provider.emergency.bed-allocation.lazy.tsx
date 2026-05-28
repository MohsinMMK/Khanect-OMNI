// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/bed-allocation")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Bed Allocation</h1>
      <p className="text-muted-foreground mt-2">Allocate emergency beds and resources.</p>
    </div>
  ),
});
