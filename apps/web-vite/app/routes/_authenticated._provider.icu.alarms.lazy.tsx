import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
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

const MOCK_ALARMS: Alarm[] = [
  { id: "1", time: "2026-05-09T14:30:00", patient: "Ravi Kumar", bed: "ICU-1", vital: "SpO2", value: "87%", threshold: "> 90%", severity: "critical", status: "active" },
  { id: "2", time: "2026-05-09T14:25:00", patient: "Sita Devi", bed: "ICU-2", vital: "HR", value: "132", threshold: "< 130", severity: "critical", status: "active" },
  { id: "3", time: "2026-05-09T14:20:00", patient: "Amit Shah", bed: "ICU-3", vital: "RR", value: "32", threshold: "< 30", severity: "warning", status: "active" },
  { id: "4", time: "2026-05-09T14:15:00", patient: "Priya Rao", bed: "ICU-5", vital: "BP", value: "160/100", threshold: "< 140/90", severity: "warning", status: "acknowledged" },
  { id: "5", time: "2026-05-09T14:10:00", patient: "John Doe", bed: "ICU-7", vital: "SpO2", value: "93%", threshold: "> 95%", severity: "warning", status: "active" },
  { id: "6", time: "2026-05-09T14:05:00", patient: "Anita Singh", bed: "ICU-8", vital: "HR", value: "115", threshold: "< 110", severity: "warning", status: "active" },
  { id: "7", time: "2026-05-09T14:00:00", patient: "Rajesh Khanna", bed: "ICU-10", vital: "RR", value: "28", threshold: "< 25", severity: "warning", status: "acknowledged" },
  { id: "8", time: "2026-05-09T13:55:00", patient: "Meena Kumari", bed: "ICU-11", vital: "SpO2", value: "88%", threshold: "> 90%", severity: "critical", status: "active" },
];

function AlarmsPage() {
  const [alarms, setAlarms] = useState<Alarm[]>(MOCK_ALARMS);
  const [filter, setFilter] = useState<"all" | "critical" | "warning">("all");

  const filteredAlarms = useMemo(() => {
    let sorted = [...alarms].sort(
      (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime(),
    );
    if (filter !== "all") {
      sorted = sorted.filter((a) => a.severity === filter);
    }
    return sorted;
  }, [alarms, filter]);

  const acknowledge = (id: string) => {
    setAlarms((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "acknowledged" as const } : a)),
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Alarm Panel</h1>
          <p className="text-sm text-muted-foreground">Active ICU alarms and alerts</p>
        </div>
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

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Bed</TableHead>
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
                  <TableCell>{alarm.bed}</TableCell>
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
              {filteredAlarms.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="text-center text-muted-foreground py-8"
                  >
                    No alarms match the selected filter.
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
