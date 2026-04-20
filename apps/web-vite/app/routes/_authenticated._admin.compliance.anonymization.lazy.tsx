import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { AnonymizationManager } from "@/components/compliance/AnonymizationManager";
import { createWebRuntime } from "@/lib/data-layer/runtime";
import { Database } from "@/components/icons/phosphor";

export const Route = createLazyFileRoute("/_authenticated/_admin/compliance/anonymization")({
  component: ComplianceAnonymizationPage,
  pendingComponent: ContentSkeleton,
});

function ComplianceAnonymizationPage() {
  const runtime = createWebRuntime();
  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Database className="size-4" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Data Anonymization</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Create research-safe anonymized datasets
        </p>
      </div>
      <AnonymizationManager runtime={runtime} tenantId="tenant-1" />
    </div>
  );
}
