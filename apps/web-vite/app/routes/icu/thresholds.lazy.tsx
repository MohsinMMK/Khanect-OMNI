import { createLazyFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CircleCheckIcon, TriangleAlertIcon } from "lucide-react";
import {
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
  SelectPopup,
  SelectItem,
  Switch,
  Button,
  cn,
} from "@khanect/ui";
import { DataCard, PageHeader, PageSurface } from "../../components/shell/PageSurface";

export const Route = createLazyFileRoute("/icu/thresholds")({
  component: ThresholdsPage,
});

type Severity = "warning" | "critical";

const SEVERITY_ITEMS: ReadonlyArray<{ label: string; value: Severity; iconClassName: string }> = [
  { label: "Warning", value: "warning", iconClassName: "text-muted-foreground" },
  { label: "Critical", value: "critical", iconClassName: "text-destructive" },
];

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
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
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
    <PageSurface>
      <PageHeader
        title="Alarm Thresholds"
        description="Configure vital sign alarm thresholds for ICU monitoring"
        actions={
          <Button onClick={handleSaveAll} className="shrink-0">
            Save All
          </Button>
        }
      />

      <DataCard
        title="Thresholds"
        description="Set min/max values, severity, and enablement per vital"
        contentClassName="px-0"
      >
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
                      onChange={(e) => updateRow(row.id, { min: e.target.value })}
                      className="w-24"
                      placeholder="-"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={row.max}
                      onChange={(e) => updateRow(row.id, { max: e.target.value })}
                      className="w-24"
                      placeholder="-"
                    />
                  </TableCell>
                  <TableCell>
                    <Select
                      items={SEVERITY_ITEMS}
                      value={row.severity}
                      onValueChange={(v) => {
                        if (v) updateRow(row.id, { severity: v });
                      }}
                    >
                      <SelectTrigger className="w-28">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectPopup>
                        {SEVERITY_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            <span className="flex items-center gap-1.5">
                              <TriangleAlertIcon className={cn("size-3", item.iconClassName)} />
                              {item.label}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectPopup>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={row.enabled}
                      onCheckedChange={(v) => updateRow(row.id, { enabled: v })}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleSaveRow(row.id)}
                      className={cn("gap-1.5", saved[row.id] && "border-primary text-primary")}
                    >
                      {saved[row.id] ? (
                        <>
                          <CircleCheckIcon data-icon="inline-end" />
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
      </DataCard>
    </PageSurface>
  );
}
