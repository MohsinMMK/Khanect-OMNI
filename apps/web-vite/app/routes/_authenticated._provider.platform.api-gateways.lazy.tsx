// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/platform/api-gateways")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">API Gateways</h1>
      <p className="text-muted-foreground mt-2">API gateway management.</p>
    </div>
  ),
});
