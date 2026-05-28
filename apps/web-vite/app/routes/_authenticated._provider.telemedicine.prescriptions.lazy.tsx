// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/prescriptions")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Telemedicine Prescriptions</h1>
      <p className="text-muted-foreground mt-2">Digital prescriptions from teleconsultations.</p>
    </div>
  ),
});
