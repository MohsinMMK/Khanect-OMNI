import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect, useCallback } from "react";
import { Card, CardContent, Badge, Button } from "@khanect/ui";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@khanect/ui";
import { Warning, CheckCircle, Funnel } from "@/components/icons/phosphor";
import { cn } from "@khanect/ui/lib/utils";
import { listIcuAlarmsServerFn, acknowledgeAlarmServerFn } from "@/lib/server-fns/icu";

export const Route = createLazyFileRoute("/_authenticated/_provider/icu/alarms")({
  component: AlarmsPage,
});

interface Alarm {
  id: string;
  time: string;
  patient: string;
  bed: string;
  vital: string;
  value: string;
  threshold: string;
  severity: "critical" | "warning";
  status: "active" | "acknowledged";
}

function AlarmsPage() {
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [filter, setFilter] = useState<"all" | "critical" | "warning">("all");
  const [loading, setLoading] = useState(true);

  const refreshAlarms = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listIcuAlarmsServerFn();
      setAlarms(
        data.map((a) => ({
          id: a.id,
          time: a.createdAt,
          patient: a.patientId.slice(0, 8),
          bed: "-",
          vital: a.vitalType,
          value: String(a.vitalValue),
          threshold: a.thresholdValue
            ? `${a.thresholdType === "min" ? ">" : "<"} ${a.thresholdValue}`
            : "-",
          severity: a.severity as "critical" | "warning",
          status: a.status as "active" | "acknowledged",
        })),
      );
    } catch {
      // keep existing on error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAlarms();
    const interval = setInterval(refreshAlarms, 30_000);
    return () => clearInterval(interval);
  }, [refreshAlarms]);

  const filteredAlarms = useMemo(() => {
    let sorted = [...alarms].sort(
      (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime(),
    );
    if (filter !== "all") {
      sorted = sorted.filter((a) => a.severity === filter);
    }
    return sorted;
  }, [alarms, filter]);

  const acknowledge = async (id: string) => {
    try {
      await acknowledgeAlarmServerFn({ data: { id, notes: "" } });
      setAlarms((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "acknowledged" as const } : a)),
      );
    } catch {
      // swallow error; UI stays unchanged
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Alarm Panel</h1>
          <p className="text-sm text-muted-foreground">Active ICU alarms and alerts</p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={refreshAlarms}
            disabled={loading}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
          <div className="flex items-center gap-2">
            <Funnel className="size-4 text-muted-foreground" />
            <select
              className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm"
              value={filter}
              onChange={(e) => setFilter(e.target.value as typeof filter)}
            >
              <option value="all">All</option>
              <option value="critical">Critical</option>
              <option value="warning">Warning</option>
            </select>
          </div>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Vital</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Threshold</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAlarms.map((alarm) => (
                <TableRow key={alarm.id}>
                  <TableCell>
                    {new Date(alarm.time).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </TableCell>
                  <TableCell>{alarm.patient}</TableCell>
                  <TableCell>{alarm.vital}</TableCell>
                  <TableCell>{alarm.value}</TableCell>
                  <TableCell>{alarm.threshold}</TableCell>
                  <TableCell>
                    <Badge
                      variant={alarm.severity === "critical" ? "critical" : "warning"}
                      className="capitalize"
                    >
                      {alarm.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 text-sm",
                        alarm.status === "active"
                          ? "text-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      {alarm.status === "active" ? (
                        <Warning className="size-4 text-warning" />
                      ) : (
                        <CheckCircle className="size-4 text-success" />
                      )}
                      {alarm.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    {alarm.status === "active" && (
                      <Button size="sm" variant="outline" onClick={() => acknowledge(alarm.id)}>
                        Acknowledge
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {filteredAlarms.length === 0 && !loading && (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center text-muted-foreground py-8"
                  >
                    No active alarms.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
