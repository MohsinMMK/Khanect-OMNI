// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/compliance/data-retention")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Data Retention</h1>
      <p className="text-muted-foreground mt-2">Manage data retention policies.</p>
    </div>
  ),
});
