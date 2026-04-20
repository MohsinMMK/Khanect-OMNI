/**
 * Anonymization Manager — create and track data anonymization jobs.
 */

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { useAnonymizationJobs, useCreateAnonymizationJob } from "@khanect/data-layer";
import type { DataLayerRuntime } from "@khanect/data-layer";
import { Database, CheckCircle, Clock, AlertCircle, Download } from "@/components/icons/phosphor";

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "completed":
      return <Badge className="bg-success/10 text-success text-[10px]">Completed</Badge>;
    case "running":
      return <Badge className="bg-primary/10 text-primary text-[10px]">Running</Badge>;
    case "pending":
      return <Badge className="bg-warning/10 text-warning text-[10px]">Pending</Badge>;
    case "failed":
      return <Badge className="bg-destructive/10 text-destructive text-[10px]">Failed</Badge>;
    default:
      return (
        <Badge variant="outline" className="text-[10px]">
          {status}
        </Badge>
      );
  }
}

interface AnonymizationManagerProps {
  runtime: DataLayerRuntime;
  tenantId: string;
}

export function AnonymizationManager({ runtime, tenantId }: AnonymizationManagerProps) {
  const { data } = useAnonymizationJobs(runtime, tenantId);
  const createMutation = useCreateAnonymizationJob(runtime);
  const [isCreating, setIsCreating] = useState(false);

  const jobs = data?.jobs ?? [];

  async function handleCreateJob() {
    setIsCreating(true);
    try {
      await createMutation.mutateAsync({
        patient_ids: ["550e8400-e29b-41d4-a716-446655440001"],
        purpose: "Research dataset",
      });
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="size-4 text-primary" />
            <CardTitle className="text-sm font-semibold">Anonymization Jobs</CardTitle>
          </div>
          <Button size="sm" className="h-7 text-xs" onClick={handleCreateJob} disabled={isCreating}>
            <Database className="mr-1 size-3" />
            New Job
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {jobs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No anonymization jobs yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {jobs.map((job) => (
              <div key={job.id} className="flex items-center justify-between rounded-lg border p-3">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={job.status} />
                    <span className="text-xs font-medium">{job.purpose}</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    {job.record_count ?? 0} records · {job.patient_ids.length} patients
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Created {new Date(job.created_at).toLocaleDateString("en-IN")}
                  </p>
                </div>
                {job.status === "completed" && job.download_url && (
                  <Button variant="ghost" size="sm" className="h-7 text-xs">
                    <Download className="mr-1 size-3" />
                    Download
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
