import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { AnonymizationManager } from "@/components/compliance/AnonymizationManager";
import { PageHeader, PageSurface } from "../components/shell/page-kit";

export const Route = createLazyFileRoute("/_authenticated/_admin/compliance/anonymization")({
  component: ComplianceAnonymizationPage,
  pendingComponent: ContentSkeleton,
});

function ComplianceAnonymizationPage() {
  return (
    <PageSurface>
      <PageHeader
        title="Anonymization Manager"
        description="Review and manage patient data anonymization requests"
      />
      <AnonymizationManager />
    </PageSurface>
  );
}
