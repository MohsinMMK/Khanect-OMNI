// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/lab-notifications")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Lab Notifications</h1>
      <p className="text-muted-foreground mt-2">Lab result notifications to patients.</p>
    </div>
  ),
});
