// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/identification")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Body Identification</h1>
      <p className="text-muted-foreground mt-2">Verification and documentation.</p>
    </div>
  ),
});
