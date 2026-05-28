// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/incinerator")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Incinerator Log</h1>
      <p className="text-muted-foreground mt-2">Burn records and emission tracking.</p>
    </div>
  ),
});
