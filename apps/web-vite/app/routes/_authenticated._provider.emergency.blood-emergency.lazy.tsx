// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/blood-emergency")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Blood Emergency</h1>
      <p className="text-muted-foreground mt-2">Manage blood emergency requests and inventory.</p>
    </div>
  ),
});
