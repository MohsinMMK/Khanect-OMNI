// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/compliance/risk-register")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Risk Register</h1>
      <p className="text-muted-foreground mt-2">Manage compliance risk register.</p>
    </div>
  ),
});
