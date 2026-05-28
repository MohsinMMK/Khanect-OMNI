// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/marketing/leads")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Lead Tracking</h1>
      <p className="text-muted-foreground mt-2">Track and manage patient leads.</p>
    </div>
  ),
});
