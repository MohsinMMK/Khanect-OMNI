// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/digital-signatures")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Digital Signatures</h1>
      <p className="text-muted-foreground mt-2">Manage digital signatures and document signing.</p>
    </div>
  ),
});
