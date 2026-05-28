// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/iop-monitoring")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">IOP Monitoring</h1>
      <p className="text-muted-foreground mt-2">Intraocular pressure monitoring records.</p>
    </div>
  ),
});
