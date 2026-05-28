// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/low-vision")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Low Vision</h1>
      <p className="text-muted-foreground mt-2">Low vision rehabilitation and aids.</p>
    </div>
  ),
});
