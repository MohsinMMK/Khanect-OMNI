// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/marketing/campaigns")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Marketing Campaigns</h1>
      <p className="text-muted-foreground mt-2">Manage marketing campaigns and promotions.</p>
    </div>
  ),
});
