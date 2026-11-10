import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { ConsentManager } from "@/components/compliance/ConsentManager";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_admin/compliance/consents")({
  component: ComplianceConsentsPage,
  pendingComponent: ContentSkeleton,
});

function ComplianceConsentsPage() {
  return (
    <PageSurface>
      <PageHeader
        title="Consent Management"
        description="Granular patient consents with full audit trail"
      />
      <ConsentManager />
    </PageSurface>
  );
}
