// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/occupancy")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Predictive Occupancy</h1>
      <p className="text-muted-foreground mt-2">Bed occupancy forecasts and predictions.</p>
    </div>
  ),
});
