// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/facilities/room-cleaning")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Room Cleaning</h1>
      <p className="text-muted-foreground mt-2">Cleaning schedules and tracking.</p>
    </div>
  ),
});
