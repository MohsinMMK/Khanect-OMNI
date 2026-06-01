"use client";

import type { PatientRecordDetail, DataLayerRuntime } from "@khanect/data-layer";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@khanect/ui";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { Plus } from "@/components/icons/hugeicons";

interface VitalsTabProps {
  record: PatientRecordDetail;
  runtime: DataLayerRuntime;
  onRecordVitals: () => void;
}

function fmt(val: number | null | undefined, unit = ""): string {
  return val != null ? `${val}${unit}` : "—";
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function VitalsTab({ record, onRecordVitals }: VitalsTabProps) {
  const vitals = record.vitals;

  const chartData = vitals
    .slice(0, 10)
    .reverse()
    .map((v) => ({
      date: new Date(v.recordedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      pulse: v.pulseBpm ?? undefined,
      systolic: v.systolicBp ?? undefined,
      diastolic: v.diastolicBp ?? undefined,
      spo2: v.oxygenSaturationPct ?? undefined,
    }));

  const pulseConfig = { pulse: { label: "Pulse", color: "hsl(var(--chart-1))" } };
  const bpConfig = {
    systolic: { label: "Systolic", color: "hsl(var(--chart-1))" },
    diastolic: { label: "Diastolic", color: "hsl(var(--chart-2))" },
  };
  const spo2Config = { spo2: { label: "SpO₂ %", color: "hsl(var(--chart-3))" } };

  return (
    <div className="gap-y-5 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      <div className="flex justify-end">
        <Button onClick={onRecordVitals} className="gap-2">
          <Plus data-icon="inline-start" />
          Record vitals
        </Button>
      </div>

      {vitals.length === 0 ? (
        <Card>
          <CardContent className="py-10">
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No vitals recorded</EmptyTitle>
              </EmptyHeader>
              <EmptyDescription>Click "Record vitals" to add the first reading.</EmptyDescription>
            </Empty>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Charts */}
          <div className="grid sm:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-1">
                <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Pulse (bpm)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer config={pulseConfig} className="h-[120px] w-full">
                  <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} width={28} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="pulse"
                      stroke="hsl(var(--chart-1))"
                      strokeWidth={2}
                      dot={{ r: 2 }}
                    />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-1">
                <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Blood pressure (mmHg)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer config={bpConfig} className="h-[120px] w-full">
                  <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} width={28} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="systolic"
                      stroke="hsl(var(--chart-1))"
                      strokeWidth={2}
                      dot={{ r: 2 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="diastolic"
                      stroke="hsl(var(--chart-2))"
                      strokeWidth={2}
                      dot={{ r: 2 }}
                    />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-1">
                <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  SpO₂ (%)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer config={spo2Config} className="h-[120px] w-full">
                  <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis domain={[90, 100]} tick={{ fontSize: 10 }} width={28} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="spo2"
                      stroke="hsl(var(--chart-3))"
                      strokeWidth={2}
                      dot={{ r: 2 }}
                    />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          {/* Full history table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Vitals history</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Temp °C</TableHead>
                    <TableHead>Pulse</TableHead>
                    <TableHead>BP sys/dia</TableHead>
                    <TableHead>SpO₂</TableHead>
                    <TableHead>RR</TableHead>
                    <TableHead className="max-w-[200px]">Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vitals.map((v) => {
                    const isOptimistic = typeof v.id === "string" && v.id.startsWith("optimistic-");
                    return (
                      <TableRow
                        key={v.id}
                        className={
                          isOptimistic
                            ? "motion-safe:animate-pulse motion-safe:bg-data-teal/10"
                            : undefined
                        }
                      >
                        <TableCell className="text-xs whitespace-nowrap">
                          {fmtDate(v.recordedAt)}
                        </TableCell>
                        <TableCell>{fmt(v.temperatureC)}</TableCell>
                        <TableCell>{fmt(v.pulseBpm, " bpm")}</TableCell>
                        <TableCell>
                          {v.systolicBp != null && v.diastolicBp != null
                            ? `${v.systolicBp}/${v.diastolicBp}`
                            : "—"}
                        </TableCell>
                        <TableCell>{fmt(v.oxygenSaturationPct, "%")}</TableCell>
                        <TableCell>{fmt(v.respiratoryRateBpm, "/min")}</TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                          {v.notes ?? "—"}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
