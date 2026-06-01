"use client";

import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@khanect/ui";
import { cn } from "@khanect/ui";
import { Bell, Gear, Plus, Trash, Warning } from "@/components/icons/hugeicons";

type MetricKey =
  | "bp_systolic"
  | "bp_diastolic"
  | "heart_rate"
  | "temperature"
  | "spo2"
  | "bed_occupancy";

type Condition = ">" | "<" | ">=" | "<=" | "=";

type ActionKey = "notify" | "critical-alert" | "auto-escalate";

interface AlertRule {
  id: string;
  metric: MetricKey;
  condition: Condition;
  threshold: number;
  action: ActionKey;
  enabled: boolean;
}

interface MockReading {
  patientId: string;
  patientName: string;
  metric: MetricKey;
  value: number;
  timestamp: string;
}

const METRIC_LABELS: Record<MetricKey, string> = {
  bp_systolic: "BP Systolic",
  bp_diastolic: "BP Diastolic",
  heart_rate: "Heart Rate",
  temperature: "Temperature",
  spo2: "SpO2",
  bed_occupancy: "Bed Occupancy",
};

const METRIC_UNITS: Record<MetricKey, string> = {
  bp_systolic: "mmHg",
  bp_diastolic: "mmHg",
  heart_rate: "bpm",
  temperature: "°C",
  spo2: "%",
  bed_occupancy: "%",
};

const ACTION_LABELS: Record<ActionKey, string> = {
  notify: "Notify",
  "critical-alert": "Critical Alert",
  "auto-escalate": "Auto Escalate",
};

const ACTION_VARIANTS: Record<ActionKey, Parameters<typeof Badge>[0]["variant"]> = {
  notify: "secondary",
  "critical-alert": "destructive",
  "auto-escalate": "outline",
};

const DEFAULT_RULES: AlertRule[] = [
  {
    id: "rule-1",
    metric: "bp_systolic",
    condition: ">",
    threshold: 160,
    action: "critical-alert",
    enabled: true,
  },
  {
    id: "rule-2",
    metric: "heart_rate",
    condition: ">",
    threshold: 120,
    action: "notify",
    enabled: true,
  },
  {
    id: "rule-3",
    metric: "spo2",
    condition: "<",
    threshold: 90,
    action: "auto-escalate",
    enabled: true,
  },
];

const MOCK_READINGS: MockReading[] = [
  {
    patientId: "P-101",
    patientName: "Aarav Sharma",
    metric: "bp_systolic",
    value: 175,
    timestamp: "2026-05-05T08:30:00",
  },
  {
    patientId: "P-102",
    patientName: "Priya Patel",
    metric: "heart_rate",
    value: 135,
    timestamp: "2026-05-05T08:25:00",
  },
  {
    patientId: "P-103",
    patientName: "Rohan Gupta",
    metric: "spo2",
    value: 86,
    timestamp: "2026-05-05T08:20:00",
  },
  {
    patientId: "P-104",
    patientName: "Sneha Iyer",
    metric: "temperature",
    value: 39.2,
    timestamp: "2026-05-05T08:15:00",
  },
  {
    patientId: "P-105",
    patientName: "Vikram Rao",
    metric: "bp_diastolic",
    value: 95,
    timestamp: "2026-05-05T08:10:00",
  },
  {
    patientId: "P-106",
    patientName: "Ananya Reddy",
    metric: "heart_rate",
    value: 55,
    timestamp: "2026-05-05T08:05:00",
  },
];

function evaluateCondition(value: number, condition: Condition, threshold: number): boolean {
  switch (condition) {
    case ">":
      return value > threshold;
    case "<":
      return value < threshold;
    case ">=":
      return value >= threshold;
    case "<=":
      return value <= threshold;
    case "=":
      return value === threshold;
    default:
      return false;
  }
}

function generateId() {
  return `rule-${crypto.randomUUID()}`;
}

/* ------------------------------------------------------------------ */
/*  Triggered Alert Badge                                             */
/* ------------------------------------------------------------------ */

function TriggeredAlertBadge({ action }: { action: ActionKey }) {
  return (
    <Badge variant={ACTION_VARIANTS[action]} className="text-xs">
      {ACTION_LABELS[action]}
    </Badge>
  );
}

/* ------------------------------------------------------------------ */
/*  Rule Dialog                                                       */
/* ------------------------------------------------------------------ */

function RuleDialog({
  rule,
  onSave,
  onClose,
  open,
  mode,
}: {
  rule?: AlertRule;
  onSave: (r: AlertRule) => void;
  onClose: () => void;
  open: boolean;
  mode: "add" | "edit";
}) {
  const [metric, setMetric] = useState<MetricKey>(rule?.metric ?? "bp_systolic");
  const [condition, setCondition] = useState<Condition>(rule?.condition ?? ">");
  const [threshold, setThreshold] = useState<string>(rule?.threshold.toString() ?? "");
  const [action, setAction] = useState<ActionKey>(rule?.action ?? "notify");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(threshold);
    if (Number.isNaN(num)) return;
    onSave({
      id: rule?.id ?? generateId(),
      metric,
      condition,
      threshold: num,
      action,
      enabled: rule?.enabled ?? true,
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{mode === "add" ? "Add Rule" : "Edit Rule"}</DialogTitle>
            <DialogDescription>
              Define a metric threshold and the action to take when triggered.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="metric" className="text-xs font-medium">
                Metric
              </Label>
              <Select value={metric} onValueChange={(v) => setMetric(v as MetricKey)}>
                <SelectTrigger id="metric" className="w-full">
                  <SelectValue placeholder="Select metric" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {(Object.keys(METRIC_LABELS) as MetricKey[]).map((k) => (
                      <SelectItem key={k} value={k}>
                        {METRIC_LABELS[k]}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="condition" className="text-xs font-medium">
                Condition
              </Label>
              <Select value={condition} onValueChange={(v) => setCondition(v as Condition)}>
                <SelectTrigger id="condition" className="w-full">
                  <SelectValue placeholder="Select condition" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {([">", "<", ">=", "<=", "="] as Condition[]).map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="threshold" className="text-xs font-medium">
                Threshold ({METRIC_UNITS[metric]})
              </Label>
              <Input
                id="threshold"
                type="number"
                step="any"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                placeholder={`Enter threshold in ${METRIC_UNITS[metric]}`}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="action" className="text-xs font-medium">
                Action
              </Label>
              <Select value={action} onValueChange={(v) => setAction(v as ActionKey)}>
                <SelectTrigger id="action" className="w-full">
                  <SelectValue placeholder="Select action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {(["notify", "critical-alert", "auto-escalate"] as ActionKey[]).map((a) => (
                      <SelectItem key={a} value={a}>
                        {ACTION_LABELS[a]}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{mode === "add" ? "Add Rule" : "Save Changes"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                    */
/* ------------------------------------------------------------------ */

export function SmartAlertRules() {
  const [rules, setRules] = useState<AlertRule[]>(DEFAULT_RULES);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<AlertRule | undefined>(undefined);

  const triggeredAlerts = useMemo(() => {
    const results: {
      reading: MockReading;
      rule: AlertRule;
    }[] = [];
    for (const reading of MOCK_READINGS) {
      for (const rule of rules) {
        if (!rule.enabled) continue;
        if (rule.metric !== reading.metric) continue;
        if (evaluateCondition(reading.value, rule.condition, rule.threshold)) {
          results.push({ reading, rule });
        }
      }
    }
    return results;
  }, [rules]);

  const handleAdd = (rule: AlertRule) => {
    setRules((prev) => [...prev, rule]);
    setEditingRule(undefined);
  };

  const handleEdit = (rule: AlertRule) => {
    setRules((prev) => prev.map((r) => (r.id === rule.id ? rule : r)));
    setEditingRule(undefined);
  };

  const handleDelete = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
  };

  const handleToggle = (id: string) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  const openAdd = () => {
    setEditingRule(undefined);
    setDialogOpen(true);
  };

  const openEdit = (rule: AlertRule) => {
    setEditingRule(rule);
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingRule(undefined);
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Gear className="size-4" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Smart Alert Rules</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Configure metric thresholds and automated alert actions
          </p>
        </div>
        <Button onClick={openAdd} className="gap-1.5">
          <Plus data-icon="inline-start" />
          Add Rule
        </Button>
      </div>

      {/* Triggered Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Warning className="size-4 text-destructive" />
            Triggered Alerts
            <Badge variant="destructive" className="text-xs">
              {triggeredAlerts.length}
            </Badge>
          </CardTitle>
          <CardDescription>
            Live alerts triggered by mock patient readings against active rules
          </CardDescription>
        </CardHeader>
        <CardContent>
          {triggeredAlerts.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <Bell className="size-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                No active alerts. All metrics within normal ranges.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {triggeredAlerts.map(({ reading, rule }, idx) => (
                <div
                  key={`${reading.patientId}-${rule.id}-${idx}`}
                  className={cn(
                    "flex items-center gap-4 rounded-lg border p-4",
                    rule.action === "critical-alert"
                      ? "border-destructive/20 bg-destructive/5"
                      : rule.action === "auto-escalate"
                        ? "border-warning/20 bg-warning/5"
                        : "border-border bg-card",
                  )}
                >
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
                    <Bell className="size-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium">{reading.patientName}</span>
                      <span className="text-xs text-muted-foreground">({reading.patientId})</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {METRIC_LABELS[reading.metric]}: {reading.value}{" "}
                      {METRIC_UNITS[reading.metric]} {rule.condition} threshold {rule.threshold}{" "}
                      {METRIC_UNITS[reading.metric]}
                    </p>
                  </div>
                  <TriggeredAlertBadge action={rule.action} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rules Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Gear className="size-4 text-muted-foreground" />
            Alert Rules
          </CardTitle>
          <CardDescription>Manage threshold rules and their associated actions</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Enabled</TableHead>
                <TableHead>Metric</TableHead>
                <TableHead>Condition</TableHead>
                <TableHead>Threshold</TableHead>
                <TableHead>Action</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rules.map((rule) => (
                <TableRow key={rule.id} className={cn(!rule.enabled && "opacity-50")}>
                  <TableCell>
                    <Switch
                      checked={rule.enabled}
                      onCheckedChange={() => handleToggle(rule.id)}
                      size="sm"
                    />
                  </TableCell>
                  <TableCell className="text-sm font-medium">
                    {METRIC_LABELS[rule.metric]}
                  </TableCell>
                  <TableCell className="text-sm">{rule.condition}</TableCell>
                  <TableCell className="text-sm">
                    {rule.threshold} {METRIC_UNITS[rule.metric]}
                  </TableCell>
                  <TableCell>
                    <TriggeredAlertBadge action={rule.action} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openEdit(rule)}
                        aria-label="Edit rule"
                      >
                        <Gear data-icon="inline-end" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDelete(rule.id)}
                        aria-label="Delete rule"
                      >
                        <Trash className="text-destructive" data-icon="inline-end" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {rules.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-sm text-muted-foreground">
                    No rules configured. Click "Add Rule" to create one.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog */}
      <RuleDialog
        rule={editingRule}
        open={dialogOpen}
        onClose={closeDialog}
        onSave={editingRule ? handleEdit : handleAdd}
        mode={editingRule ? "edit" : "add"}
      />
    </div>
  );
}
