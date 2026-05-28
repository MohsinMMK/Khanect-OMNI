// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/api-gateway")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">API Gateway</h1>
      <p className="text-muted-foreground mt-2">Manage API gateway routes and policies.</p>
    </div>
  ),
});
