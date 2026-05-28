// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/visual-acuity")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Visual Acuity</h1>
      <p className="text-muted-foreground mt-2">Visual acuity tests and prescriptions.</p>
    </div>
  ),
});
