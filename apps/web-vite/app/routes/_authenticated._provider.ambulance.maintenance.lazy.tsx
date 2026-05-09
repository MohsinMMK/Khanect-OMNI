// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/ambulance/maintenance")({
  component: () => <div className="p-6"><h1 className="text-2xl font-semibold">Maintenance</h1><p className="text-muted-foreground mt-2">Ambulance maintenance schedules and records.</p></div>,
});