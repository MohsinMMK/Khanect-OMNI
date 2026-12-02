import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect, useCallback } from "react";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  toastManager,
} from "@khanect/ui";
import { CircleCheckIcon, CircleXIcon, FunnelIcon, TriangleAlertIcon } from "lucide-react";
import { cn } from "@khanect/ui/lib/utils";
import { listIcuAlarmsServerFn, acknowledgeAlarmServerFn } from "@/lib/server-fns/icu";
import { DataCard, PageHeader, PageSurface } from "../components/shell/page-kit";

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

type SeverityFilter = "all" | "critical" | "warning";

const SEVERITY_FILTER_OPTIONS: { value: SeverityFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "critical", label: "Critical" },
  { value: "warning", label: "Warning" },
];

function AlarmsPage() {
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [filter, setFilter] = useState<SeverityFilter>("all");
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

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
      setLoadFailed(false);
    } catch (error) {
      // Keep the alarms already shown, but say they may be out of date (SafeMessage: never the
      // error's own text).
      console.error("ICU alarms load failed", error);
      setLoadFailed(true);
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
    } catch (error) {
      console.error("ICU alarm acknowledge failed", error);
      toastManager.add({ type: "error", title: "Couldn't acknowledge the alarm. Try again." });
    }
  };

  return (
    <PageSurface>
      <PageHeader
        title="Alarm Panel"
        description="Active ICU alarms and alerts"
        actions={
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={refreshAlarms} disabled={loading}>
              {loading ? "Loading..." : "Refresh"}
            </Button>
            <div className="flex items-center gap-2">
              <FunnelIcon className="size-4 text-muted-foreground" />
              <Select
                items={SEVERITY_FILTER_OPTIONS}
                value={filter}
                onValueChange={(value) => value != null && setFilter(value)}
              >
                <SelectTrigger aria-label="Filter by severity" className="w-auto">
                  <SelectValue />
                </SelectTrigger>
                <SelectPopup>
                  {SEVERITY_FILTER_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </div>
          </div>
        }
      />

      {loadFailed ? (
        <Alert variant="error" data-testid="alarms-load-error">
          <CircleXIcon aria-hidden="true" />
          <AlertDescription>
            Couldn&apos;t load ICU alarms. The list may be out of date. Try refreshing.
          </AlertDescription>
        </Alert>
      ) : null}

      <DataCard layout="table">
        <Table variant="card">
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
                    variant={alarm.severity === "critical" ? "destructive" : "outline"}
                    className="capitalize"
                  >
                    {alarm.severity}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 text-sm",
                      alarm.status === "active" ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {alarm.status === "active" ? (
                      <TriangleAlertIcon className="size-4 text-muted-foreground" />
                    ) : (
                      <CircleCheckIcon className="size-4 text-primary" />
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
            {filteredAlarms.length === 0 && !loading && !loadFailed && (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                  No active alarms.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </DataCard>
    </PageSurface>
  );
}
