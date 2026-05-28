// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/clinical/blood-bank")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Blood Bank</h1>
      <p className="text-muted-foreground mt-2">Inventory, cross-match, transfusion logs.</p>
    </div>
  ),
});
