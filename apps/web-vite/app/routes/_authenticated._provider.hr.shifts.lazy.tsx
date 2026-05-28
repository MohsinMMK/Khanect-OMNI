// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/shifts")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Shift Roster</h1>
      <p className="text-muted-foreground mt-2">Shift scheduling and roster management.</p>
    </div>
  ),
});
