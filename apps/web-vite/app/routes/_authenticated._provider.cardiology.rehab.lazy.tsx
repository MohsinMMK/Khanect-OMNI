// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/cardiology/rehab")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Rehab</h1>
      <p className="text-muted-foreground mt-2">Cardiology Rehab records.</p>
    </div>
  ),
});
