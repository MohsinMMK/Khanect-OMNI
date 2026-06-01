import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { AnonymizationManager } from "@/components/compliance/AnonymizationManager";
import { EyeSlash } from "@/components/icons/hugeicons";

export const Route = createLazyFileRoute("/_authenticated/_admin/compliance/anonymization")({
  component: ComplianceAnonymizationPage,
  pendingComponent: ContentSkeleton,
});

function ComplianceAnonymizationPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <EyeSlash className="size-4" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Anonymization Manager</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Review and manage patient data anonymization requests
        </p>
      </div>
      <AnonymizationManager />
    </div>
  );
}
