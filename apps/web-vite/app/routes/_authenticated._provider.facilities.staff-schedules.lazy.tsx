// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/facilities/staff-schedules")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Staff Schedules</h1>
      <p className="text-muted-foreground mt-2">Description.</p>
    </div>
  ),
});
