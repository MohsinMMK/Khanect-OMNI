// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/onboarding")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Tenant Onboarding</h1>
      <p className="text-muted-foreground mt-2">New hospital setup, wizard, templates.</p>
    </div>
  ),
});
