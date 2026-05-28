// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/oculoplasty")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Oculoplasty</h1>
      <p className="text-muted-foreground mt-2">Oculoplastic surgery records and planning.</p>
    </div>
  ),
});
