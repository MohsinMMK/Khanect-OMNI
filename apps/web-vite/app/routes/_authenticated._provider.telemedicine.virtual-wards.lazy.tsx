// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/virtual-wards")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Virtual Wards</h1>
      <p className="text-muted-foreground mt-2">Virtual ward management and patient tracking.</p>
    </div>
  ),
});
