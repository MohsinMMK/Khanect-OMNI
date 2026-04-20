/**
 * Referrals Panel — incoming/outgoing referral lists with actions.
 */

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@khanect/ui";
import { useReferrals, useUpdateReferralStatus, type DataLayerRuntime } from "@khanect/data-layer";
import {
  ArrowRight,
  CheckCircle,
  XCircle,
  Clock,
  Building,
  User,
} from "@/components/icons/phosphor";

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "pending":
      return <Badge className="bg-warning/10 text-warning">Pending</Badge>;
    case "accepted":
      return <Badge className="bg-success/10 text-success">Accepted</Badge>;
    case "rejected":
      return <Badge className="bg-destructive/10 text-destructive">Rejected</Badge>;
    case "completed":
      return <Badge className="bg-primary/10 text-primary">Completed</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function PriorityBadge({ priority }: { priority: string }) {
  switch (priority) {
    case "emergency":
      return <Badge className="bg-destructive/10 text-destructive text-[10px]">EMERGENCY</Badge>;
    case "urgent":
      return <Badge className="bg-warning/10 text-warning text-[10px]">URGENT</Badge>;
    default:
      return (
        <Badge variant="outline" className="text-[10px]">
          Routine
        </Badge>
      );
  }
}

interface ReferralListProps {
  direction: "sent" | "received";
  runtime: DataLayerRuntime;
}

function ReferralList({ direction, runtime }: ReferralListProps) {
  const { data } = useReferrals(runtime, direction);
  const updateMutation = useUpdateReferralStatus(runtime);
  const [actingId, setActingId] = useState<string | null>(null);

  const referrals = data?.referrals ?? [];

  async function handleStatus(id: string, status: string) {
    setActingId(id);
    try {
      await updateMutation.mutateAsync({ id, input: { status: status as any } });
    } finally {
      setActingId(null);
    }
  }

  if (referrals.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-center">
        <Clock className="mx-auto size-5 text-muted-foreground" />
        <p className="mt-2 text-sm text-muted-foreground">No {direction} referrals</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {referrals.map((r) => (
        <div key={r.id} className="flex items-start gap-3 rounded-lg border p-3">
          <div className="mt-0.5">
            <User className="size-4 text-muted-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Patient: {r.patient_id.slice(0, 8)}</span>
                <PriorityBadge priority={r.priority} />
              </div>
              <StatusBadge status={r.status} />
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">{r.reason}</p>
            <div className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
              <Building className="size-3" />
              {direction === "sent" ? "To:" : "From:"} {r.patient_id.slice(0, 8)}
            </div>
            {direction === "received" && r.status === "pending" && (
              <div className="mt-2 flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  onClick={() => handleStatus(r.id, "accepted")}
                  disabled={actingId === r.id}
                >
                  <CheckCircle className="mr-1 size-3" />
                  Accept
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs text-destructive"
                  onClick={() => handleStatus(r.id, "rejected")}
                  disabled={actingId === r.id}
                >
                  <XCircle className="mr-1 size-3" />
                  Reject
                </Button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ReferralsPanel({ runtime }: { runtime: DataLayerRuntime }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Referrals</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="incoming">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="incoming">Incoming</TabsTrigger>
            <TabsTrigger value="outgoing">Outgoing</TabsTrigger>
          </TabsList>
          <TabsContent value="incoming" className="mt-3">
            <ReferralList direction="received" runtime={runtime} />
          </TabsContent>
          <TabsContent value="outgoing" className="mt-3">
            <ReferralList direction="sent" runtime={runtime} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
