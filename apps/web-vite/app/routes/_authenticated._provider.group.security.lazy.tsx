// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/security")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Group Security</h1>
      <p className="text-muted-foreground mt-2">Group-wide audit, threat detection.</p>
    </div>
  ),
});
