// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/clinical-notes")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Clinical Notes</h1>
      <p className="text-muted-foreground mt-2">Manage clinical notes and documentation.</p>
    </div>
  ),
});
