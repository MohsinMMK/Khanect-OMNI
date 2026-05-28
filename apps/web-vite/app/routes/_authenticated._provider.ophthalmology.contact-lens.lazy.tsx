// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/contact-lens")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Contact Lens</h1>
      <p className="text-muted-foreground mt-2">Contact lens fittings and prescriptions.</p>
    </div>
  ),
});
