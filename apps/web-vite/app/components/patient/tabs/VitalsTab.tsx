"use client";

import type { PatientRecordDetail, DataLayerRuntime } from "@khanect/data-layer";
import {
  Button,
  Card,
  CardFrame,
  CardFrameHeader,
  CardFrameTitle,
  CardPanel,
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
import { PlusIcon } from "lucide-react";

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

const pulseConfig = { pulse: { label: "Pulse", color: "var(--chart-1)" } };
const bpConfig = {
  systolic: { label: "Systolic", color: "var(--chart-1)" },
  diastolic: { label: "Diastolic", color: "var(--chart-2)" },
};
const spo2Config = { spo2: { label: "SpO₂ %", color: "var(--chart-3)" } };

type ChartRow = {
  date: string;
  pulse?: number;
  systolic?: number;
  diastolic?: number;
  spo2?: number;
};

/** One small trend chart in a coss Card; the series colours come from the chart config. */
function TrendCard({
  title,
  config,
  data,
  domain,
}: {
  title: string;
  config: Record<string, { label: string; color: string }>;
  data: ChartRow[];
  domain?: [number, number];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardPanel>
        <ChartContainer config={config} className="h-30 w-full">
          <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" tickLine={false} axisLine={false} />
            <YAxis domain={domain} tickLine={false} axisLine={false} width={28} />
            <ChartTooltip content={<ChartTooltipContent />} />
            {Object.keys(config).map((key) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={`var(--color-${key})`}
                strokeWidth={2}
                dot={{ r: 2 }}
              />
            ))}
          </LineChart>
        </ChartContainer>
      </CardPanel>
    </Card>
  );
}

export function VitalsTab({ record, onRecordVitals }: VitalsTabProps) {
  const vitals = record.vitals;

  const chartData: ChartRow[] = vitals
    .slice(0, 10)
    .reverse()
    .map((v) => ({
      date: new Date(v.recordedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      pulse: v.pulseBpm ?? undefined,
      systolic: v.systolicBp ?? undefined,
      diastolic: v.diastolicBp ?? undefined,
      spo2: v.oxygenSaturationPct ?? undefined,
    }));

  return (
    <div className="flex flex-col gap-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      <div className="flex justify-end">
        <Button onClick={onRecordVitals}>
          <PlusIcon data-icon="inline-start" />
          Record vitals
        </Button>
      </div>

      {vitals.length === 0 ? (
        <Card>
          <CardPanel>
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No vitals recorded</EmptyTitle>
                <EmptyDescription>Click "Record vitals" to add the first reading.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </CardPanel>
        </Card>
      ) : (
        <>
          {/* Charts */}
          <div className="grid gap-4 sm:grid-cols-3">
            <TrendCard title="Pulse (bpm)" config={pulseConfig} data={chartData} />
            <TrendCard title="Blood pressure (mmHg)" config={bpConfig} data={chartData} />
            <TrendCard title="SpO₂ (%)" config={spo2Config} data={chartData} domain={[90, 100]} />
          </div>

          {/* Full history table */}
          <CardFrame>
            <CardFrameHeader>
              <CardFrameTitle>Vitals history</CardFrameTitle>
            </CardFrameHeader>
            <Table variant="card">
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Temp °C</TableHead>
                  <TableHead>Pulse</TableHead>
                  <TableHead>BP sys/dia</TableHead>
                  <TableHead>SpO₂</TableHead>
                  <TableHead>RR</TableHead>
                  <TableHead className="max-w-50">Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vitals.map((v) => {
                  const isOptimistic = typeof v.id === "string" && v.id.startsWith("optimistic-");
                  return (
                    <TableRow
                      key={v.id}
                      data-optimistic={isOptimistic ? "true" : undefined}
                      className={isOptimistic ? "motion-safe:animate-pulse" : undefined}
                    >
                      <TableCell className="text-muted-foreground">{fmtDate(v.recordedAt)}</TableCell>
                      <TableCell>{fmt(v.temperatureC)}</TableCell>
                      <TableCell>{fmt(v.pulseBpm, " bpm")}</TableCell>
                      <TableCell>
                        {v.systolicBp != null && v.diastolicBp != null
                          ? `${v.systolicBp}/${v.diastolicBp}`
                          : "—"}
                      </TableCell>
                      <TableCell>{fmt(v.oxygenSaturationPct, "%")}</TableCell>
                      <TableCell>{fmt(v.respiratoryRateBpm, "/min")}</TableCell>
                      <TableCell className="max-w-50 truncate text-muted-foreground">
                        {v.notes ?? "—"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardFrame>
        </>
      )}
    </div>
  );
}
