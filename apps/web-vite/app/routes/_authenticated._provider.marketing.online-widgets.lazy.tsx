// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/marketing/online-widgets")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Online Widgets</h1>
      <p className="text-muted-foreground mt-2">Manage online widgets and embeds.</p>
    </div>
  ),
});
