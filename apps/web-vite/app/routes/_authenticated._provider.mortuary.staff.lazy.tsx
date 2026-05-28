// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/staff")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Mortuary Staff</h1>
      <p className="text-muted-foreground mt-2">Staff records and qualifications.</p>
    </div>
  ),
});
