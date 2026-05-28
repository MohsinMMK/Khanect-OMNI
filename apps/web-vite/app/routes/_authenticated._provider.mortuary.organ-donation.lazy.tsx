// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/organ-donation")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Organ Donation</h1>
      <p className="text-muted-foreground mt-2">Donor consent and retrieval tracking.</p>
    </div>
  ),
});
