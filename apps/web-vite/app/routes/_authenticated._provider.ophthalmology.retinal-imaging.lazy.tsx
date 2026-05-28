// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/retinal-imaging")(
  {
    component: () => (
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Retinal Imaging</h1>
        <p className="text-muted-foreground mt-2">Retinal scans and imaging reports.</p>
      </div>
    ),
  },
);
