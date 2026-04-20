import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { AuditLogViewer } from "@/components/compliance/AuditLogViewer";
import { createWebRuntime } from "@/lib/data-layer/runtime";
import { ScrollText } from "@/components/icons/phosphor";

export const Route = createLazyFileRoute("/_authenticated/_admin/compliance/audit-logs")({
  component: ComplianceAuditPage,
  pendingComponent: ContentSkeleton,
});

function ComplianceAuditPage() {
  const runtime = createWebRuntime();
  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ScrollText className="size-4" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Audit Logs</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          DPDP-compliant audit trail for all data access and modifications
        </p>
      </div>
      <AuditLogViewer runtime={runtime} />
    </div>
  );
}
