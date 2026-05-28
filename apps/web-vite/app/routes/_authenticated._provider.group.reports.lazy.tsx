// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/reports")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Group Reports</h1>
      <p className="text-muted-foreground mt-2">Centralized dashboard, consolidated P&L.</p>
    </div>
  ),
});
