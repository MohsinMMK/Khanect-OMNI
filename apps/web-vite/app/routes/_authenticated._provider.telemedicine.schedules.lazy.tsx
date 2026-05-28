// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/schedules")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Telemedicine Schedules</h1>
      <p className="text-muted-foreground mt-2">Schedule and manage telemedicine appointments.</p>
    </div>
  ),
});
