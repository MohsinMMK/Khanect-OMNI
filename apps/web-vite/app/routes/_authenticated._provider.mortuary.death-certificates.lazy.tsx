// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/death-certificates")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Death Certificates</h1>
      <p className="text-muted-foreground mt-2">Certificate issuance and records.</p>
    </div>
  ),
});
