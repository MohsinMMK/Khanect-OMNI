import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { AnonymizationManager } from "@/components/compliance/AnonymizationManager";
import { EyeSlash } from "@/components/icons/hugeicons";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_admin/compliance/anonymization")({
  component: ComplianceAnonymizationPage,
  pendingComponent: ContentSkeleton,
});

function ComplianceAnonymizationPage() {
  return (
    <PageSurface>
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <EyeSlash className="size-4" />
            </span>
            Anonymization Manager
          </span>
        }
        description="Review and manage patient data anonymization requests"
      />
      <AnonymizationManager />
    </PageSurface>
  );
}
