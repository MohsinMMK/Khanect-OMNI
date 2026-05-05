import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@khanect/ui";
import { cn } from "@khanect/ui";
import {
  EyeSlash,
  CheckCircle,
  XCircle,
  Eye,
  Calendar,
  User,
  Spinner,
} from "@/components/icons/phosphor";
import {
  anonymizationJobsQueryOptions,
  createAnonymizationJobServerFn,
  updateAnonymizationJobServerFn,
} from "@/lib/server-fns/compliance-extended";

type AnonymizationStatus = "pending" | "processing" | "completed" | "failed";

interface AnonymizationRequest {
  id: string;
  patientName: string;
  requestDate: string;
  status: AnonymizationStatus;
  requestedBy: string;
  recordCount?: number;
  errorMessage?: string;
}

function toUIStatus(status: string): AnonymizationStatus {
  if (["pending", "processing", "completed", "failed"].includes(status))
    return status as AnonymizationStatus;
  return "pending";
}

function StatusBadge({ status }: { status: AnonymizationStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-xs capitalize",
        status === "pending" && "border-warning/20 bg-warning/10 text-warning",
        status === "processing" && "border-primary/20 bg-primary/10 text-primary",
        status === "completed" && "border-success/20 bg-success/10 text-success",
        status === "failed" && "border-destructive/20 bg-destructive/10 text-destructive"
      )}
    >
      {status}
    </Badge>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  actionLabel: string;
  actionVariant?: "default" | "destructive";
  onConfirm: () => void;
}

function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  actionLabel,
  actionVariant = "default",
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant={actionVariant} onClick={onConfirm}>
            {actionLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AnonymizationManager() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery(anonymizationJobsQueryOptions());

  const [selectedRequest, setSelectedRequest] = useState<AnonymizationRequest | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    type: "approve" | "reject" | null;
    request: AnonymizationRequest | null;
  }>({ open: false, type: null, request: null });

  const updateJob = useMutation({
    mutationFn: (vars: { id: string; status: string }) =>
      updateAnonymizationJobServerFn({ data: vars }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["compliance", "anonymization"] });
      setConfirmDialog({ open: false, type: null, request: null });
    },
  });

  const createJob = useMutation({
    mutationFn: (vars: { patient_ids: string[]; purpose: string }) =>
      createAnonymizationJobServerFn({ data: vars }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["compliance", "anonymization"] });
    },
  });

  const requests: AnonymizationRequest[] =
    data?.jobs?.map((job: any) => ({
      id: job.id,
      patientName:
        job.patient_ids?.length === 1
          ? job.patient_ids[0]
          : `${job.patient_ids?.length ?? 0} patients`,
      requestDate: job.created_at,
      status: toUIStatus(job.status),
      requestedBy: job.purpose || "System",
      recordCount: job.record_count,
      errorMessage: job.error_message,
    })) ?? [];

  const handleApprove = (request: AnonymizationRequest) => {
    updateJob.mutate({ id: request.id, status: "completed" });
  };

  const handleReject = (request: AnonymizationRequest) => {
    updateJob.mutate({ id: request.id, status: "failed" });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Spinner className="size-6 animate-spin text-primary" />
        <span className="ml-2 text-sm text-muted-foreground">Loading anonymization jobs…</span>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-destructive">
          Failed to load anonymization jobs: {error.message}
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <EyeSlash className="size-4 text-primary" />
              <CardTitle className="text-sm font-semibold">Anonymization Requests</CardTitle>
            </div>
            <Button
              size="sm"
              className="h-7 text-xs"
              onClick={() =>
                createJob.mutate({
                  patient_ids: [crypto.randomUUID()],
                  purpose: "Manual request",
                })
              }
              disabled={createJob.isPending}
            >
              {createJob.isPending ? (
                <Spinner className="mr-1 size-3 animate-spin" />
              ) : (
                <CheckCircle className="mr-1 size-3" />
              )}
              New Request
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {requests.length === 0 ? (
            <div className="py-6 text-center text-sm text-muted-foreground">
              No anonymization requests found.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {requests.map((request) => (
                <div
                  key={request.id}
                  className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={request.status} />
                      <span className="text-sm font-medium">{request.patientName}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="size-3" />
                        {new Date(request.requestDate).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="size-3" />
                        {request.requestedBy}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 gap-1 text-xs"
                      onClick={() => setSelectedRequest(request)}
                    >
                      <Eye className="size-3" />
                      View Details
                    </Button>
                    {request.status === "pending" && (
                      <>
                        <Button
                          size="sm"
                          className="h-7 gap-1 text-xs"
                          onClick={() =>
                            setConfirmDialog({ open: true, type: "approve", request })
                          }
                          disabled={updateJob.isPending}
                        >
                          <CheckCircle className="size-3" />
                          Approve
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="h-7 gap-1 text-xs"
                          onClick={() =>
                            setConfirmDialog({ open: true, type: "reject", request })
                          }
                          disabled={updateJob.isPending}
                        >
                          <XCircle className="size-3" />
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Details Dialog */}
      <Dialog
        open={selectedRequest !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedRequest(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Anonymization Request</DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Request ID</span>
                  <span className="text-sm font-medium">{selectedRequest.id}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Patients</span>
                  <span className="text-sm font-medium">{selectedRequest.patientName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Request Date</span>
                  <span className="text-sm font-medium">
                    {new Date(selectedRequest.requestDate).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Requested By</span>
                  <span className="text-sm font-medium">{selectedRequest.requestedBy}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <StatusBadge status={selectedRequest.status} />
                </div>
                {selectedRequest.recordCount !== undefined && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Records</span>
                    <span className="text-sm font-medium">{selectedRequest.recordCount}</span>
                  </div>
                )}
                {selectedRequest.errorMessage && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Error</span>
                    <span className="text-sm font-medium text-destructive">
                      {selectedRequest.errorMessage}
                    </span>
                  </div>
                )}
              </div>

              {selectedRequest.status === "pending" && (
                <DialogFooter className="gap-2">
                  <Button variant="outline" onClick={() => setSelectedRequest(null)}>
                    Close
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      setSelectedRequest(null);
                      setConfirmDialog({
                        open: true,
                        type: "reject",
                        request: selectedRequest,
                      });
                    }}
                  >
                    Reject
                  </Button>
                  <Button
                    onClick={() => {
                      setSelectedRequest(null);
                      setConfirmDialog({
                        open: true,
                        type: "approve",
                        request: selectedRequest,
                      });
                    }}
                  >
                    Approve
                  </Button>
                </DialogFooter>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        open={confirmDialog.open && confirmDialog.type === "approve"}
        onOpenChange={(open) => {
          if (!open) setConfirmDialog({ open: false, type: null, request: null });
        }}
        title="Approve Anonymization Request"
        description={`Are you sure you want to approve the anonymization request for ${confirmDialog.request?.patientName}? This action cannot be undone.`}
        actionLabel="Approve"
        actionVariant="default"
        onConfirm={() => {
          if (confirmDialog.request) handleApprove(confirmDialog.request);
        }}
      />

      <ConfirmDialog
        open={confirmDialog.open && confirmDialog.type === "reject"}
        onOpenChange={(open) => {
          if (!open) setConfirmDialog({ open: false, type: null, request: null });
        }}
        title="Reject Anonymization Request"
        description={`Are you sure you want to reject the anonymization request for ${confirmDialog.request?.patientName}? This action cannot be undone.`}
        actionLabel="Reject"
        actionVariant="destructive"
        onConfirm={() => {
          if (confirmDialog.request) handleReject(confirmDialog.request);
        }}
      />
    </>
  );
}
