import { createLazyFileRoute, useSearch } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { HealthTimeline } from "@/components/engagement/HealthTimeline";
import { createWebRuntime } from "@/lib/data-layer/runtime";
import { CalendarDays } from "@/components/icons/hugeicons";
import { Alert, AlertTitle, AlertDescription } from "@khanect/ui";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_admin/engagement/timeline")({
  component: EngagementTimelinePage,
  pendingComponent: ContentSkeleton,
});

function EngagementTimelinePage() {
  const runtime = createWebRuntime();
  const search = useSearch({ from: "/_authenticated/_admin/engagement/timeline" }) as {
    patientId?: string;
  };
  const patientId = search.patientId;

  return (
    <PageSurface>
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CalendarDays className="size-4" />
            </span>
            Health Timeline
          </span>
        }
        description="Unified patient health journey across visits, prescriptions, and results"
      />

      {!patientId ? (
        <Alert variant="destructive">
          <AlertTitle>No patient selected</AlertTitle>
          <AlertDescription>
            Please select a patient to view their health timeline. Navigate to Patients and choose a
            patient record.
          </AlertDescription>
        </Alert>
      ) : (
        <HealthTimeline runtime={runtime} patientId={patientId} />
      )}
    </PageSurface>
  );
}
