// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/compliance/consent-audit")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Consent Audit</h1>
      <p className="text-muted-foreground mt-2">View consent audit trails.</p>
    </div>
  ),
});
