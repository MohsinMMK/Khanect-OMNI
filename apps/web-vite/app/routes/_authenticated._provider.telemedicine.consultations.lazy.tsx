// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/consultations")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Telemedicine Consultations</h1>
      <p className="text-muted-foreground mt-2">Video consultations and virtual visits.</p>
    </div>
  ),
});
