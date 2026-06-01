import { createLazyFileRoute, useSearch } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { HealthTimeline } from "@/components/engagement/HealthTimeline";
import { createWebRuntime } from "@/lib/data-layer/runtime";
import { CalendarDays } from "@/components/icons/hugeicons";
import { Alert, AlertTitle, AlertDescription } from "@khanect/ui";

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
    <div className="flex flex-col gap-6 p-6">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <CalendarDays className="size-4" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Health Timeline</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Unified patient health journey across visits, prescriptions, and results
        </p>
      </div>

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
    </div>
  );
}
