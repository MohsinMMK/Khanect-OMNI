// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/data-collection")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Data Collection</h1>
      <p className="text-muted-foreground mt-2">Manage study data collection and verification.</p>
    </div>
  ),
});
