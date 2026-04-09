import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { facilitiesJobsQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { ClipboardText, WarningCircle } from "@/components/icons/phosphor";
import { Alert, AlertDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_facilities/facilities")({
  component: FacilitiesJobsPage,
  pendingComponent: ContentSkeleton,
});

function FacilitiesJobsPage() {
  const { data } = useSuspenseQuery(facilitiesJobsQueryOptions(webRuntime));

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My Jobs</h1>
        <p className="text-muted-foreground mt-1">
          Manage your housekeeping, maintenance, and security tasks
        </p>
      </div>

      {data.warning && (
        <Alert>
          <WarningCircle className="h-5 w-5 text-warning" />
          <AlertDescription>{data.warning}</AlertDescription>
        </Alert>
      )}

      {data.jobs.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ClipboardText className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="text-lg font-medium">No jobs assigned</h3>
            <p className="mt-2 text-muted-foreground">
              You don&apos;t have any active jobs at the moment.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {data.jobs.map((job) => (
            <Card
              key={job.id}
              className="transition-shadow hover:shadow-md"
            >
              <CardContent className="flex items-start justify-between p-6">
                <div>
                  <h3 className="font-semibold text-lg">{job.title}</h3>
                  {job.description && (
                    <p className="mt-1 text-muted-foreground">{job.description}</p>
                  )}
                </div>
                <Badge
                  variant={
                    job.priority === "urgent"
                      ? "destructive"
                      : job.priority === "high"
                        ? "outline"
                        : job.priority === "low"
                          ? "secondary"
                          : "outline"
                  }
                >
                  {job.priority}
                </Badge>
              </CardContent>
              <div className="flex items-center gap-4 px-6 pb-6 text-sm text-muted-foreground">
                <Badge
                  variant={
                    job.status === "completed"
                      ? "secondary"
                      : job.status === "in_progress"
                        ? "default"
                        : job.status === "overdue"
                          ? "destructive"
                          : "outline"
                  }
                >
                  {job.status.replace("_", " ")}
                </Badge>
                {job.due_at && <span>Due: {new Date(job.due_at).toLocaleDateString()}</span>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
