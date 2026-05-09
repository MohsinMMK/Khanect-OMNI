// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/facilities/equipment-maintenance")({
  component: () => <div className="p-6"><h1 className="text-2xl font-semibold">Equipment Maintenance</h1><p className="text-muted-foreground mt-2">Asset tracking and service records.</p></div>,
});
