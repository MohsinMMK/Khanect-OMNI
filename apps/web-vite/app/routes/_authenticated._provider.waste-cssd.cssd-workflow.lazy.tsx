// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/cssd-workflow")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">CSSD Workflow</h1>
      <p className="text-muted-foreground mt-2">Instrument cleaning and sterilization workflow.</p>
    </div>
  ),
});
