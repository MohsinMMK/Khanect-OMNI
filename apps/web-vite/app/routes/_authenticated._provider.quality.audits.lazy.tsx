// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/quality/audits")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Clinical Audits</h1>
      <p className="text-muted-foreground mt-2">Manage clinical audit processes.</p>
    </div>
  ),
});
