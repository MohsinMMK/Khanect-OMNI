/**
 * Consent Manager — manage patient consents with audit trail.
 */

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { usePatientConsents, useCreateConsent, useUpdateConsent } from "@khanect/data-layer";
import type { DataLayerRuntime, ConsentPurpose, ConsentStatus } from "@khanect/data-layer";
import { Shield, CheckCircle, XCircle, Clock, FileText } from "@/components/icons/phosphor";

const PURPOSE_LABELS: Record<string, string> = {
  treatment: "Treatment",
  research: "Research",
  marketing: "Marketing",
  data_sharing: "Data Sharing",
};

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "granted":
      return <Badge className="bg-success/10 text-success text-[10px]">Granted</Badge>;
    case "revoked":
      return <Badge className="bg-destructive/10 text-destructive text-[10px]">Revoked</Badge>;
    case "expired":
      return (
        <Badge variant="outline" className="text-[10px]">
          Expired
        </Badge>
      );
    case "pending":
      return <Badge className="bg-warning/10 text-warning text-[10px]">Pending</Badge>;
    default:
      return (
        <Badge variant="outline" className="text-[10px]">
          {status}
        </Badge>
      );
  }
}

interface ConsentManagerProps {
  runtime: DataLayerRuntime;
  patientId: string;
}

export function ConsentManager({ runtime, patientId }: ConsentManagerProps) {
  const { data } = usePatientConsents(runtime, patientId);
  const updateMutation = useUpdateConsent(runtime);
  const [actingId, setActingId] = useState<string | null>(null);

  const consents = data?.consents ?? [];

  async function handleStatusChange(id: string, status: ConsentStatus) {
    setActingId(id);
    try {
      await updateMutation.mutateAsync({
        id,
        input: { status, revoked_at: status === "revoked" ? new Date().toISOString() : undefined },
      });
    } finally {
      setActingId(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Shield className="size-4 text-primary" />
          <CardTitle className="text-sm font-semibold">Consent Management</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {consents.length === 0 ? (
          <p className="text-sm text-muted-foreground">No consents recorded.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {consents.map((consent) => (
              <div
                key={consent.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <FileText className="size-3 text-muted-foreground" />
                    <span className="text-xs font-medium">
                      {PURPOSE_LABELS[consent.purpose] ?? consent.purpose}
                    </span>
                    <StatusBadge status={consent.status} />
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    Version {consent.version}
                    {consent.granted_at &&
                      ` · Granted ${new Date(consent.granted_at).toLocaleDateString("en-IN")}`}
                  </p>
                </div>
                {consent.status === "granted" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => handleStatusChange(consent.id, "revoked")}
                    disabled={actingId === consent.id}
                  >
                    <XCircle className="mr-1 size-3" />
                    Revoke
                  </Button>
                )}
                {consent.status === "revoked" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => handleStatusChange(consent.id, "granted")}
                    disabled={actingId === consent.id}
                  >
                    <CheckCircle className="mr-1 size-3" />
                    Re-grant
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
