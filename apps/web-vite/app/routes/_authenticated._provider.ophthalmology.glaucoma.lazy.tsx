// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/glaucoma")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Glaucoma Monitoring</h1>
      <p className="text-muted-foreground mt-2">Glaucoma patient monitoring and care plans.</p>
    </div>
  ),
});
