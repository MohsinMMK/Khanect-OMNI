import { useState } from "react";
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
} from "@/components/icons/phosphor";
import { Alert, AlertTitle, AlertDescription } from "@khanect/ui";

type AnonymizationStatus = "pending" | "processing" | "completed" | "failed";

interface AnonymizationRequest {
  id: string;
  patientName: string;
  requestDate: string;
  status: AnonymizationStatus;
  requestedBy: string;
}

const MOCK_REQUESTS: AnonymizationRequest[] = [
  {
    id: "anm-001",
    patientName: "Rahul Sharma",
    requestDate: "2026-05-01T09:30:00",
    status: "pending",
    requestedBy: "Dr. A. Kumar",
  },
  {
    id: "anm-002",
    patientName: "[REDACTED]",
    requestDate: "2026-04-28T14:15:00",
    status: "processing",
    requestedBy: "Dr. S. Patel",
  },
  {
    id: "anm-003",
    patientName: "Priya Nair",
    requestDate: "2026-04-25T11:00:00",
    status: "completed",
    requestedBy: "Admin User",
  },
  {
    id: "anm-004",
    patientName: "[REDACTED]",
    requestDate: "2026-04-20T16:45:00",
    status: "failed",
    requestedBy: "Dr. A. Kumar",
  },
  {
    id: "anm-005",
    patientName: "Vikram Rao",
    requestDate: "2026-04-18T08:20:00",
    status: "pending",
    requestedBy: "Dr. M. Singh",
  },
  {
    id: "anm-006",
    patientName: "[REDACTED]",
    requestDate: "2026-04-15T13:10:00",
    status: "completed",
    requestedBy: "Admin User",
  },
];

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
  const [requests, setRequests] = useState<AnonymizationRequest[]>(MOCK_REQUESTS);
  const [selectedRequest, setSelectedRequest] = useState<AnonymizationRequest | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    type: "approve" | "reject" | null;
    request: AnonymizationRequest | null;
  }>({ open: false, type: null, request: null });

  const handleApprove = (request: AnonymizationRequest) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === request.id ? { ...r, status: "completed" as const } : r))
    );
    setConfirmDialog({ open: false, type: null, request: null });
  };

  const handleReject = (request: AnonymizationRequest) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === request.id ? { ...r, status: "failed" as const } : r))
    );
    setConfirmDialog({ open: false, type: null, request: null });
  };

  return (
    <>
      <Alert className="mb-4 border-warning/20 bg-warning/10 text-warning">
        <AlertTitle>Backend pending</AlertTitle>
        <AlertDescription className="text-warning/80">
          Anonymization management is not yet connected to the backend. Changes will not persist.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <EyeSlash className="size-4 text-primary" />
            <CardTitle className="text-sm font-semibold">Anonymization Requests</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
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
                  <span className="text-sm text-muted-foreground">Patient Name</span>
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

      {/* Confirmation Dialog */}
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
