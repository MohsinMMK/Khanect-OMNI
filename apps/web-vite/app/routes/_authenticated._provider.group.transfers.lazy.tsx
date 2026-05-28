// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/transfers")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Cross-hospital Transfers</h1>
      <p className="text-muted-foreground mt-2">Referrals, transfer requests, medical records.</p>
    </div>
  ),
});
