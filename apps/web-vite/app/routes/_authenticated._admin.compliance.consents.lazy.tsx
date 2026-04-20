import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { ConsentManager } from "@/components/compliance/ConsentManager";
import { createWebRuntime } from "@/lib/data-layer/runtime";
import { Shield } from "@/components/icons/phosphor";

export const Route = createLazyFileRoute("/_authenticated/_admin/compliance/consents")({
  component: ComplianceConsentsPage,
  pendingComponent: ContentSkeleton,
});

function ComplianceConsentsPage() {
  const runtime = createWebRuntime();
  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Shield className="size-4" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Consent Management</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Granular patient consents with full audit trail
        </p>
      </div>
      <ConsentManager runtime={runtime} patientId="550e8400-e29b-41d4-a716-446655440001" />
    </div>
  );
}
