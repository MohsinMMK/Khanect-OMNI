// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/marketing/referrals")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Referrals</h1>
      <p className="text-muted-foreground mt-2">Track referrals and rewards.</p>
    </div>
  ),
});
