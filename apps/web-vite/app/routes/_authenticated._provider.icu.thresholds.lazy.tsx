import { createLazyFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { InfoIcon, TriangleAlertIcon } from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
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
import { DataCard, PageHeader, PageSurface } from "../components/shell/page-kit";

export const Route = createLazyFileRoute("/_authenticated/_provider/icu/thresholds")({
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

/**
 * No server function stores alarm thresholds yet, so edits here only live in this page's state.
 * Saving is disabled and the page says so, rather than pretending to persist clinical settings.
 */
function ThresholdsPage() {
  const [rows, setRows] = useState<ThresholdRow[]>(INITIAL_ROWS);

  const updateRow = (id: string, patch: Partial<ThresholdRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  return (
    <PageSurface>
      <PageHeader
        title="Alarm Thresholds"
        description="Configure vital sign alarm thresholds for ICU monitoring"
        actions={
          <Button disabled className="shrink-0">
            Save All (not yet persisted)
          </Button>
        }
      />

      <Alert data-testid="thresholds-not-persisted">
        <InfoIcon aria-hidden="true" />
        <AlertTitle>Not yet persisted</AlertTitle>
        <AlertDescription>
          Threshold changes are not saved and do not change live ICU alarms. They are lost when you
          leave this page.
        </AlertDescription>
      </Alert>

      <DataCard
        title="Thresholds"
        description="Set min/max values, severity, and enablement per vital"
        layout="table"
      >
        <Table variant="card">
          <TableHeader>
            <TableRow>
              <TableHead>Vital</TableHead>
              <TableHead>Min</TableHead>
              <TableHead>Max</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Enabled</TableHead>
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
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataCard>
    </PageSurface>
  );
}
