// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/consent")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Informed Consent</h1>
      <p className="text-muted-foreground mt-2">Manage informed consent documents and status.</p>
    </div>
  ),
});
