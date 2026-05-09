// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/ambulance/schedules")({
  component: () => <div className="p-6"><h1 className="text-2xl font-semibold">Schedules</h1><p className="text-muted-foreground mt-2">Ambulance shift schedules and roster management.</p></div>,
});