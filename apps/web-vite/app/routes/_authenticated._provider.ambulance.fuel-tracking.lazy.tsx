// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/ambulance/fuel-tracking")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Fuel Tracking</h1>
      <p className="text-muted-foreground mt-2">Fuel consumption tracking.</p>
    </div>
  ),
});
