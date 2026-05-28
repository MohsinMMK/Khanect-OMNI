// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/recordings")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Consultation Recordings</h1>
      <p className="text-muted-foreground mt-2">Recorded telemedicine consultations.</p>
    </div>
  ),
});
