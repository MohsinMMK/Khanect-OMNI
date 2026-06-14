import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { ConsentManager } from "@/components/compliance/ConsentManager";
import { Handshake } from "@/components/icons/hugeicons";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_admin/compliance/consents")({
  component: ComplianceConsentsPage,
  pendingComponent: ContentSkeleton,
});

function ComplianceConsentsPage() {
  return (
    <PageSurface>
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Handshake className="size-4" />
            </span>
            Consent Management
          </span>
        }
        description="Granular patient consents with full audit trail"
      />
      <ConsentManager />
    </PageSurface>
  );
}
