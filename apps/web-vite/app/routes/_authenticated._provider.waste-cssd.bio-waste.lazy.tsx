// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/bio-waste")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Bio-waste Tracking</h1>
      <p className="text-muted-foreground mt-2">Waste collection and disposal tracking.</p>
    </div>
  ),
});
