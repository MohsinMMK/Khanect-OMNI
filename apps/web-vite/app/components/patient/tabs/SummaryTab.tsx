"use client";

import type { PatientRecordDetail } from "@khanect/data-layer";
import {
  Badge,
  Button,
  Card,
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
} from "@khanect/ui";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  CalendarIcon,
  CircleCheckIcon,
  FileTextIcon,
  HeartPulseIcon,
  StethoscopeIcon,
} from "lucide-react";
import type { WorkspaceTab } from "../workspace/PatientWorkspace";
import type { DataLayerRuntime } from "@khanect/data-layer";

interface SummaryTabProps {
  record: PatientRecordDetail;
  onTabChange: (tab: WorkspaceTab) => void;
  runtime?: DataLayerRuntime;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function SummaryTab({ record, onTabChange, runtime }: SummaryTabProps) {
  const { vitals, diagnoses, tasks, appointments, clinicalNotes, documents } = record;

  const latestVital = vitals[0];
  const activeDx = diagnoses.filter((d) => d.status === "active");
  const openTasks = tasks.filter((t) => t.status !== "completed");
  const upcomingAppts = appointments
    .filter((a) => new Date(a.scheduled_at) >= new Date())
    .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime())
    .slice(0, 3);

  // Vitals chart data — last 8 readings, oldest first
  const chartData = vitals
    .slice(0, 8)
    .reverse()
    .map((v) => ({
      date: new Date(v.recordedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      pulse: v.pulseBpm ?? undefined,
      spo2: v.oxygenSaturationPct ?? undefined,
    }));

  const chartConfig = {
    pulse: { label: "Pulse (bpm)", color: "hsl(var(--chart-1))" },
    spo2: { label: "SpO₂ (%)", color: "hsl(var(--chart-2))" },
  };

  return (
    <div className="gap-y-6 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      {/* KPI row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard
          label="Latest pulse"
          value={latestVital?.pulseBpm != null ? `${latestVital.pulseBpm} bpm` : "—"}
          icon={<HeartPulseIcon className="size-5 text-chart-1" />}
          sub={latestVital ? formatDate(latestVital.recordedAt) : undefined}
          onClick={() => onTabChange("vitals")}
        />
        <KpiCard
          label="Latest BP"
          value={
            latestVital?.systolicBp != null && latestVital?.diastolicBp != null
              ? `${latestVital.systolicBp}/${latestVital.diastolicBp}`
              : "—"
          }
          icon={<HeartPulseIcon className="size-5 text-destructive" />}
          sub={latestVital ? "mmHg" : undefined}
          onClick={() => onTabChange("vitals")}
        />
        <KpiCard
          label="Active diagnoses"
          value={String(activeDx.length)}
          icon={<StethoscopeIcon className="size-5 text-chart-3" />}
          sub={activeDx[0]?.label}
          onClick={() => onTabChange("clinical")}
        />
        <KpiCard
          label="Open tasks"
          value={String(openTasks.length)}
          icon={<CircleCheckIcon className="size-5 text-primary" />}
          sub={openTasks[0]?.title}
          onClick={() => onTabChange("visits")}
        />
      </div>

      {/* Vitals trend */}
      {chartData.length > 0 ? (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Pulse &amp; SpO₂ trend</CardTitle>
          </CardHeader>
          <CardPanel>
            <ChartContainer config={chartConfig} className="h-[180px] w-full">
              <AreaChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} width={32} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="pulse"
                  stroke="hsl(var(--chart-1))"
                  fill="hsl(var(--chart-1)/0.1)"
                  strokeWidth={2}
                  dot={false}
                />
                <Area
                  type="monotone"
                  dataKey="spo2"
                  stroke="hsl(var(--chart-2))"
                  fill="hsl(var(--chart-2)/0.1)"
                  strokeWidth={2}
                  dot={false}
                />
              </AreaChart>
            </ChartContainer>
          </CardPanel>
        </Card>
      ) : (
        <Card>
          <CardPanel className="py-8">
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No vitals recorded</EmptyTitle>
              </EmptyHeader>
              <EmptyDescription>Use "Record vitals" to add the first reading.</EmptyDescription>
            </Empty>
          </CardPanel>
        </Card>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {/* Upcoming appointments */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <CalendarIcon className="size-4 text-muted-foreground" />
              Upcoming appointments
            </CardTitle>
          </CardHeader>
          <CardPanel>
            {upcomingAppts.length > 0 ? (
              <ul className="gap-y-2">
                {upcomingAppts.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-2 text-sm">
                    <div>
                      <p className="font-medium leading-tight text-muted-foreground">{a.reason ?? "Appointment"}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDateTime(a.scheduled_at)}
                      </p>
                    </div>
                    <Badge variant="secondary" className="text-xs shrink-0">
                      {a.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No upcoming appointments.</p>
            )}
          </CardPanel>
        </Card>

        {/* Recent notes */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Recent notes</CardTitle>
          </CardHeader>
          <CardPanel>
            {clinicalNotes.length > 0 ? (
              <ul className="gap-y-2">
                {clinicalNotes.slice(0, 3).map((note) => (
                  <li
                    key={note.id}
                    className="cursor-pointer rounded-3xl border px-3 py-2 text-sm hover:bg-muted/50 transition-colors"
                    onClick={() => onTabChange("notes")}
                  >
                    <p className="font-medium truncate text-muted-foreground">{note.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {note.noteType} · {formatDate(note.recordedAt)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No clinical notes yet.</p>
            )}
          </CardPanel>
        </Card>
      </div>

      {/* Documents */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <FileTextIcon className="size-4 text-muted-foreground" />
            Documents
          </CardTitle>
        </CardHeader>
        <CardPanel>
          {documents.length > 0 ? (
            <ul className="gap-y-2">
              {documents.slice(0, 5).map((doc) => (
                <li
                  key={doc.id}
                  className="flex items-center justify-between gap-2 text-sm rounded-3xl border px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="font-medium truncate text-muted-foreground">{doc.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {doc.type.replace("_", " ")} · {formatDate(doc.createdAt)}
                    </p>
                  </div>
                  {runtime && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="shrink-0"
                      onClick={async () => {
                        try {
                          const { signedUrl } = await runtime.patients.getDocumentSignedUrl(doc.id);
                          window.open(signedUrl, "_blank");
                        } catch {
                          // ignore
                        }
                      }}
                    >
                      Download
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No documents uploaded yet.</p>
          )}
        </CardPanel>
      </Card>
    </div>
  );
}

function KpiCard({
  label,
  value,
  icon,
  sub,
  onClick,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  sub?: string;
  onClick?: () => void;
}) {
  return (
    <Card
      className="cursor-pointer  motion-safe:transition-all motion-safe:duration-200 motion-safe:hover:scale-[1.01] motion-safe:active:scale-[0.99]"
      onClick={onClick}
    >
      <CardPanel className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground truncate">{label}</p>
            <p className="text-2xl font-bold leading-tight mt-0.5 text-muted-foreground">{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-0.5 truncate">{sub}</p>}
          </div>
          <div className="shrink-0 mt-0.5">{icon}</div>
        </div>
      </CardPanel>
    </Card>
  );
}
