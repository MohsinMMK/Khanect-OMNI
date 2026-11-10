"use client";

import type { ReactNode } from "react";
import type { PatientRecordDetail } from "@khanect/data-layer";
import {
  Alert,
  AlertDescription,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Progress,
  Separator,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@khanect/ui";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ArrowLeftIcon,
  CalendarIcon,
  ChartColumnIcon,
  CircleAlertIcon,
  ClipboardListIcon,
  ClockIcon,
  DropletIcon,
  FileTextIcon,
  HeartIcon,
  IdCardIcon,
  MailIcon,
  PhoneIcon,
  ShieldCheckIcon,
  ShieldOffIcon,
  StethoscopeIcon,
} from "lucide-react";

interface PatientRecordPageContentProps {
  record: PatientRecordDetail;
  onBack: () => void;
}

type Vital = PatientRecordDetail["vitals"][number];

const chartConfig = {
  pulse: {
    label: "Pulse",
    color: "var(--chart-1)",
  },
  oxygen: {
    label: "SpO2",
    color: "var(--chart-2)",
  },
};

function patientName(record: PatientRecordDetail) {
  return `${record.patient.first_name} ${record.patient.last_name}`.trim() || "Patient";
}

function initials(record: PatientRecordDetail) {
  const first = record.patient.first_name.charAt(0);
  const last = record.patient.last_name.charAt(0);
  return `${first}${last}`.trim().toUpperCase() || "P";
}

function formatDateTime(value?: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString([], {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(value?: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString([], {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function statusTone(status?: string | null) {
  const normalized = status?.toLowerCase() ?? "";
  if (
    ["active", "final", "available", "completed", "granted", "verified", "linked"].includes(
      normalized,
    )
  ) {
    return "default" as const;
  }
  if (["pending", "scheduled", "preliminary"].includes(normalized)) {
    return "secondary" as const;
  }
  return "outline" as const;
}

function latestVital(vitals: Vital[]) {
  return vitals[0] ?? null;
}

function vitalsChartData(vitals: Vital[]) {
  return [...vitals]
    .reverse()
    .slice(-8)
    .map((vital) => ({
      recordedAt: formatDate(vital.recordedAt),
      pulse: vital.pulseBpm ?? null,
      oxygen: vital.oxygenSaturationPct ?? null,
    }));
}

function EmptyModule({ title, description }: { title: string; description: string }) {
  return (
    <Empty className="min-h-36 border">
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

function MetricCard({
  label,
  value,
  helper,
  icon: Icon,
}: {
  label: string;
  value: string;
  helper: string;
  icon: typeof HeartIcon;
}) {
  return (
    <Card
      size="sm"
      className="transition-colors duration-200 hover:bg-muted/30 motion-reduce:transition-none"
    >
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className="text-muted-foreground" />
          {label}
        </CardTitle>
        <CardDescription>{helper}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-lg font-semibold tracking-tight text-foreground">{value}</div>
      </CardContent>
    </Card>
  );
}

function TimelineItem({
  children,
  meta,
  title,
  icon: Icon,
}: {
  children?: ReactNode;
  meta: string;
  title: string;
  icon: typeof ClockIcon;
}) {
  return (
    <div className="flex gap-3 rounded-3xl border bg-card p-3 transition-colors duration-200 hover:bg-muted/30 motion-reduce:transition-none">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Icon />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
          <div className="font-medium text-foreground">{title}</div>
          <div className="text-xs text-muted-foreground">{meta}</div>
        </div>
        {children ? <div className="mt-2 text-sm text-muted-foreground">{children}</div> : null}
      </div>
    </div>
  );
}

export function PatientRecordPageContent({ record, onBack }: PatientRecordPageContentProps) {
  const patient = record.patient;
  const latest = latestVital(record.vitals);
  const chartData = vitalsChartData(record.vitals);
  const abhaNumber = record.abdm.abhaNumber ?? patient.abha_id;
  const activeDiagnosis = record.diagnoses.find(
    (diagnosis) => diagnosis.status.toLowerCase() === "active",
  );

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="flex flex-col gap-4 rounded-3xl border bg-card p-4 transition-shadow duration-200  motion-reduce:transition-none">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar size="lg" className="bg-muted">
              <AvatarFallback>{initials(record)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mb-2 px-0"
                onClick={onBack}
              >
                <span data-icon="inline-start">
                  <ArrowLeftIcon data-icon="inline-start" />
                </span>
                Back to patients
              </Button>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                  {patientName(record)}
                </h1>
                {patient.blood_group ? (
                  <Badge variant="secondary">{patient.blood_group}</Badge>
                ) : null}
                {abhaNumber ? <Badge variant="outline">ABHA {abhaNumber}</Badge> : null}
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <PhoneIcon />
                  {patient.phone ?? "No phone"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MailIcon />
                  {patient.email ?? "No email"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <IdCardIcon />
                  {patient.gender ?? "Gender not recorded"}
                </span>
              </div>
            </div>
          </div>

          <div className="grid gap-2 text-sm sm:grid-cols-2 lg:min-w-80">
            <div className="rounded-2xl border bg-background p-3">
              <div className="text-xs uppercase text-muted-foreground">Date of birth</div>
              <div className="mt-1 font-medium">{formatDate(patient.date_of_birth)}</div>
            </div>
            <div className="rounded-2xl border bg-background p-3">
              <div className="text-xs uppercase text-muted-foreground">ABDM</div>
              <div className="mt-1 flex items-center gap-2 font-medium">
                {record.abdm.linked ? <ShieldCheckIcon /> : <ShieldOffIcon />}
                {record.abdm.linked ? "Linked" : "Not linked"}
              </div>
            </div>
          </div>
        </div>

        {record.warnings.length > 0 ? (
          <div className="flex flex-col gap-2">
            {record.warnings.map((warning) => (
              <Alert key={warning}>
                <CircleAlertIcon />
                <AlertDescription>{warning}</AlertDescription>
              </Alert>
            ))}
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={HeartIcon}
          label="Pulse"
          value={latest?.pulseBpm ? `${latest.pulseBpm} bpm` : "-"}
          helper={latest ? `Recorded ${formatDateTime(latest.recordedAt)}` : "No vitals recorded"}
        />
        <MetricCard
          icon={DropletIcon}
          label="Blood pressure"
          value={
            latest?.systolicBp && latest.diastolicBp
              ? `${latest.systolicBp}/${latest.diastolicBp}`
              : "-"
          }
          helper="Latest reading"
        />
        <MetricCard
          icon={StethoscopeIcon}
          label="Active diagnosis"
          value={activeDiagnosis ? "1 active" : "-"}
          helper={activeDiagnosis?.code ?? "No active diagnosis"}
        />
        <MetricCard
          icon={ClipboardListIcon}
          label="Open tasks"
          value={`${record.tasks.filter((task) => task.status.toLowerCase() !== "completed").length}`}
          helper={`${record.tasks.length} total tasks`}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Latest vitals</CardTitle>
            <CardDescription>
              Pulse and oxygen saturation trend from recent readings.
            </CardDescription>
            <CardAction>
              <Badge variant={latest ? "default" : "secondary"}>
                {latest ? "Live record" : "No data"}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 ? (
              <div className="flex flex-col gap-4">
                <ChartContainer config={chartConfig} className="h-64 w-full">
                  <AreaChart data={chartData} margin={{ left: 4, right: 12, top: 12, bottom: 0 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="recordedAt" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis tickLine={false} axisLine={false} tickMargin={8} width={32} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                      type="monotone"
                      dataKey="pulse"
                      stroke="var(--color-pulse)"
                      fill="var(--color-pulse)"
                      fillOpacity={0.18}
                    />
                    <Area
                      type="monotone"
                      dataKey="oxygen"
                      stroke="var(--color-oxygen)"
                      fill="var(--color-oxygen)"
                      fillOpacity={0.12}
                    />
                  </AreaChart>
                </ChartContainer>
                {latest?.oxygenSaturationPct ? (
                  <div className="rounded-2xl border p-3">
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="font-medium">SpO2</span>
                      <span className="text-muted-foreground">{latest.oxygenSaturationPct}%</span>
                    </div>
                    <Progress
                      value={latest.oxygenSaturationPct}
                      aria-label="Latest oxygen saturation"
                    />
                  </div>
                ) : null}
              </div>
            ) : (
              <EmptyModule
                title="No vitals yet"
                description="Vitals will appear after the first clinical reading."
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Identity and safety</CardTitle>
            <CardDescription>Clinical identifiers available to the provider team.</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-3 text-sm">
              <div className="rounded-2xl border p-3">
                <dt className="text-xs uppercase text-muted-foreground">Allergies</dt>
                <dd className="mt-1 font-medium">{patient.allergies ?? "None recorded"}</dd>
              </div>
              <div className="rounded-2xl border p-3">
                <dt className="text-xs uppercase text-muted-foreground">Address</dt>
                <dd className="mt-1 font-medium">{patient.address ?? "Not recorded"}</dd>
              </div>
              <div className="rounded-2xl border p-3">
                <dt className="text-xs uppercase text-muted-foreground">Emergency contact</dt>
                <dd className="mt-1 font-medium">{patient.emergency_contact ?? "Not recorded"}</dd>
              </div>
              <div className="rounded-2xl border p-3">
                <dt className="text-xs uppercase text-muted-foreground">Consent</dt>
                <dd className="mt-1 font-medium">{record.abdm.consentStatus ?? "Not recorded"}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="timeline" className="gap-4">
        <TabsList className="flex w-full justify-start overflow-x-auto">
          <TabsTrigger value="timeline">
            <span data-icon="inline-start">
              <ChartColumnIcon />
            </span>
            Timeline
          </TabsTrigger>
          <TabsTrigger value="notes">
            <span data-icon="inline-start">
              <FileTextIcon />
            </span>
            Clinical notes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="timeline" className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Record timeline</CardTitle>
              <CardDescription>
                Recent clinical activity, documents, orders, and appointments.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3">
                {record.labResults.map((result) => (
                  <TimelineItem
                    key={result.id}
                    icon={ClipboardListIcon}
                    title={result.testName}
                    meta={formatDateTime(result.resultedAt)}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={statusTone(result.status)}>{result.status}</Badge>
                      <span>{result.resultValue ?? "No result value"}</span>
                      {result.interpretation ? <span>{result.interpretation}</span> : null}
                    </div>
                  </TimelineItem>
                ))}
                {record.diagnoses.map((diagnosis) => (
                  <TimelineItem
                    key={diagnosis.id}
                    icon={StethoscopeIcon}
                    title={diagnosis.label}
                    meta={formatDateTime(diagnosis.recordedAt)}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={statusTone(diagnosis.status)}>{diagnosis.status}</Badge>
                      {diagnosis.code ? (
                        <span>
                          {diagnosis.system
                            ? `${diagnosis.system} ${diagnosis.code}`
                            : diagnosis.code}
                        </span>
                      ) : null}
                    </div>
                  </TimelineItem>
                ))}
                {record.documents.map((document) => (
                  <TimelineItem
                    key={document.id}
                    icon={FileTextIcon}
                    title={document.name}
                    meta={formatDateTime(document.createdAt)}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline">{document.type.replace("_", " ")}</Badge>
                      <span>{document.uploadedBy}</span>
                    </div>
                  </TimelineItem>
                ))}
                {record.imagingStudies.map((study) => (
                  <TimelineItem
                    key={study.id}
                    icon={ChartColumnIcon}
                    title={study.title}
                    meta={formatDateTime(study.performedAt)}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={statusTone(study.status)}>{study.modality}</Badge>
                      <span>{study.reportSummary ?? study.status}</span>
                    </div>
                  </TimelineItem>
                ))}
                {record.appointments.map((appointment) => (
                  <TimelineItem
                    key={appointment.id}
                    icon={CalendarIcon}
                    title={appointment.reason ?? "Appointment"}
                    meta={formatDateTime(appointment.scheduled_at)}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={statusTone(appointment.status)}>{appointment.status}</Badge>
                      {appointment.notes ? <span>{appointment.notes}</span> : null}
                    </div>
                  </TimelineItem>
                ))}
                {record.labResults.length +
                  record.diagnoses.length +
                  record.documents.length +
                  record.imagingStudies.length +
                  record.appointments.length ===
                0 ? (
                  <EmptyModule
                    title="No timeline entries"
                    description="Clinical activity will appear here after records are added."
                  />
                ) : null}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes" className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Clinical notes</CardTitle>
              <CardDescription>Provider-authored notes for the patient record.</CardDescription>
            </CardHeader>
            <CardContent>
              {record.clinicalNotes.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {record.clinicalNotes.map((note) => (
                    <article key={note.id} className="rounded-2xl border bg-background p-4">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <h2 className="font-medium text-foreground">{note.title}</h2>
                          <p className="text-xs text-muted-foreground">
                            {note.authorName ?? "Clinical team"} - {note.noteType}
                          </p>
                        </div>
                        <Badge variant="outline">{formatDateTime(note.recordedAt)}</Badge>
                      </div>
                      <Separator className="my-3" />
                      <p className="text-sm text-muted-foreground">{note.body}</p>
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyModule
                  title="No clinical notes"
                  description="Notes will appear when the care team records them."
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
