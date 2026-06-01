import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { ConsentManager } from "@/components/compliance/ConsentManager";
import { Handshake } from "@/components/icons/hugeicons";

export const Route = createLazyFileRoute("/_authenticated/_admin/compliance/consents")({
  component: ComplianceConsentsPage,
  pendingComponent: ContentSkeleton,
});

function ComplianceConsentsPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Handshake className="size-4" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Consent Management</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Granular patient consents with full audit trail
        </p>
      </div>
      <ConsentManager />
    </div>
  );
}
