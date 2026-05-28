// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/training")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">CSSD Staff Training</h1>
      <p className="text-muted-foreground mt-2">Training records and competency assessments.</p>
    </div>
  ),
});
