// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/launch/security")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Security Audit</h1>
      <p className="text-muted-foreground mt-2">Findings, remediation, compliance.</p>
    </div>
  ),
});
