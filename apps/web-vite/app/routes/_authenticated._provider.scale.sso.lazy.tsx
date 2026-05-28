// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/sso")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">SSO Configurations</h1>
      <p className="text-muted-foreground mt-2">Manage single sign-on integrations.</p>
    </div>
  ),
});
