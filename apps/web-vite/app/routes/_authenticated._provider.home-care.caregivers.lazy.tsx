// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/caregivers")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Caregivers</h1>
      <p className="text-muted-foreground mt-2">Manage assigned caregivers for home patients.</p>
    </div>
  ),
});
