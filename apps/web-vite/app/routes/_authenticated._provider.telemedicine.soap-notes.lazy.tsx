// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/soap-notes")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">SOAP Notes</h1>
      <p className="text-muted-foreground mt-2">Digital SOAP notes from teleconsultations.</p>
    </div>
  ),
});
