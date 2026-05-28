// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/coroner")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Coroner Integration</h1>
      <p className="text-muted-foreground mt-2">Inquest and verdict tracking.</p>
    </div>
  ),
});
