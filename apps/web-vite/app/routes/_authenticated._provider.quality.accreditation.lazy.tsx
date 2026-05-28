// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/quality/accreditation")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Accreditation Docs</h1>
      <p className="text-muted-foreground mt-2">Manage accreditation documentation.</p>
    </div>
  ),
});
