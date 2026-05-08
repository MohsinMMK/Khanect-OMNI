import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Sliders } from "@phosphor-icons/react";
import { Warning, CheckCircle } from "@/components/icons/phosphor";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Switch,
  Button,
  cn,
} from "@khanect/ui";

export const Route = createFileRoute("/icu/thresholds")({
  loader: async () => null,
  component: ThresholdsPage,
});

type Severity = "warning" | "critical";

interface ThresholdRow {
  id: string;
  label: string;
  min: string;
  max: string;
  severity: Severity;
  enabled: boolean;
}

const VITALS = [
  { id: "heart_rate", label: "Heart Rate" },
  { id: "bp_systolic", label: "BP Systolic" },
  { id: "bp_diastolic", label: "BP Diastolic" },
  { id: "temperature", label: "Temperature" },
  { id: "spo2", label: "SpO2" },
  { id: "respiratory_rate", label: "Respiratory Rate" },
  { id: "cvp", label: "CVP" },
  { id: "etco2", label: "EtCO2" },
  { id: "fio2", label: "FiO2" },
  { id: "peep", label: "PEEP" },
  { id: "gcs_total", label: "GCS Total" },
];

const INITIAL_ROWS: ThresholdRow[] = VITALS.map((v) => ({
  id: v.id,
  label: v.label,
  min: "",
  max: "",
  severity: "warning",
  enabled: true,
}));

function ThresholdsPage() {
  const [rows, setRows] = useState<ThresholdRow[]>(INITIAL_ROWS);
  const [saved, setSaved] = useState<Record<string, boolean>>({});

  const updateRow = (id: string, patch: Partial<ThresholdRow>) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
    );
    setSaved((prev) => ({ ...prev, [id]: false }));
  };

  const handleSaveRow = (id: string) => {
    setSaved((prev) => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setSaved((prev) => ({ ...prev, [id]: false }));
    }, 2000);
  };

  const handleSaveAll = () => {
    const next: Record<string, boolean> = {};
    rows.forEach((r) => (next[r.id] = true));
    setSaved(next);
    setTimeout(() => {
      setSaved({});
    }, 2000);
  };

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold flex items-center gap-2">
          <Sliders className="size-5 text-primary" />
          Alarm Thresholds
        </h1>
        <p className="text-sm text-muted-foreground">
          Configure vital sign alarm thresholds for ICU monitoring
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Thresholds</CardTitle>
            <CardDescription>
              Set min/max values, severity, and enablement per vital
            </CardDescription>
          </div>
          <Button onClick={handleSaveAll} className="shrink-0">
            Save All
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vital</TableHead>
                  <TableHead>Min</TableHead>
                  <TableHead>Max</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Enabled</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.label}</TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        value={row.min}
                        onChange={(e) =>
                          updateRow(row.id, { min: e.target.value })
                        }
                        className="w-24"
                        placeholder="-"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        value={row.max}
                        onChange={(e) =>
                          updateRow(row.id, { max: e.target.value })
                        }
                        className="w-24"
                        placeholder="-"
                      />
                    </TableCell>
                    <TableCell>
                      <Select
                        value={row.severity}
                        onValueChange={(v) =>
                          updateRow(row.id, { severity: v as Severity })
                        }
                      >
                        <SelectTrigger className="w-28">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="warning">
                            <span className="flex items-center gap-1.5">
                              <Warning className="size-3 text-warning" />
                              Warning
                            </span>
                          </SelectItem>
                          <SelectItem value="critical">
                            <span className="flex items-center gap-1.5">
                              <Warning className="size-3 text-destructive" />
                              Critical
                            </span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={row.enabled}
                        onCheckedChange={(v) =>
                          updateRow(row.id, { enabled: v })
                        }
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSaveRow(row.id)}
                        className={cn(
                          "gap-1.5",
                          saved[row.id] && "border-success text-success"
                        )}
                      >
                        {saved[row.id] ? (
                          <>
                            <CheckCircle className="size-3.5" />
                            Saved
                          </>
                        ) : (
                          "Save"
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
