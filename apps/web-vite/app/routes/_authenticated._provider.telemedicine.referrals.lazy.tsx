// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/referrals")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Digital Referrals</h1>
      <p className="text-muted-foreground mt-2">Telemedicine referrals and transfers.</p>
    </div>
  ),
});
