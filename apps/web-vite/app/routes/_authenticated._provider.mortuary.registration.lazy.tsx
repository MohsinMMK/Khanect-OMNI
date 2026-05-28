// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/registration")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Mortuary Registration</h1>
      <p className="text-muted-foreground mt-2">Deceased admission and tracking.</p>
    </div>
  ),
});
