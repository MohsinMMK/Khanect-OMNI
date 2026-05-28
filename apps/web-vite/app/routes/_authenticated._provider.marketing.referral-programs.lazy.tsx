// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/marketing/referral-programs")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Referral Programs</h1>
      <p className="text-muted-foreground mt-2">Manage patient referral programs.</p>
    </div>
  ),
});
