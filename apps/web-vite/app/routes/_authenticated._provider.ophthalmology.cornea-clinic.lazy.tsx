// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/cornea-clinic")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Cornea Clinic</h1>
      <p className="text-muted-foreground mt-2">Cornea clinic consultations and procedures.</p>
    </div>
  ),
});
