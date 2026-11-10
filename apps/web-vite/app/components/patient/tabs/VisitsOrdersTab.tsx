"use client";

import type { PatientRecordDetail } from "@khanect/data-layer";
import {
  Badge,
  Card,
  CardPanel,
  CardHeader,
  CardTitle,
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

interface VisitsOrdersTabProps {
  record: PatientRecordDetail;
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function apptStatusVariant(status: string): "default" | "secondary" | "outline" | "destructive" {
  if (status === "completed") return "secondary";
  if (status === "cancelled") return "destructive";
  if (status === "scheduled") return "default";
  return "outline";
}

function labStatusVariant(status: string): "default" | "secondary" | "outline" {
  if (status === "final") return "secondary";
  if (status === "preliminary") return "outline";
  return "default";
}

export function VisitsOrdersTab({ record }: VisitsOrdersTabProps) {
  const { appointments, labResults, imagingStudies } = record;
  const upcoming = appointments.filter((a) => new Date(a.scheduled_at) >= new Date());
  const past = appointments.filter((a) => new Date(a.scheduled_at) < new Date()).slice(0, 10);

  return (
    <div className="gap-y-5 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      {/* Upcoming */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Upcoming appointments</CardTitle>
        </CardHeader>
        <CardPanel>
          {upcoming.length > 0 ? (
            <ul className="gap-y-2">
              {upcoming.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between gap-3 rounded-3xl border px-3 py-2.5"
                >
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{a.reason ?? "Appointment"}</p>
                    <p className="text-xs text-muted-foreground">{fmtDate(a.scheduled_at)}</p>
                  </div>
                  <Badge variant={apptStatusVariant(a.status)} className="text-xs">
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

      {/* Past */}
      {past.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Past appointments</CardTitle>
          </CardHeader>
          <CardPanel>
            <ul className="gap-y-2">
              {past.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">{fmtDate(a.scheduled_at)}</span>
                  <span className="flex-1 text-center truncate">{a.reason ?? "Visit"}</span>
                  <Badge variant={apptStatusVariant(a.status)} className="text-xs">
                    {a.status}
                  </Badge>
                </li>
              ))}
            </ul>
          </CardPanel>
        </Card>
      )}

      {/* Lab results */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Lab results</CardTitle>
        </CardHeader>
        <CardPanel className="p-0 overflow-x-auto">
          {labResults.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Test</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {labResults.map((lr) => (
                  <TableRow key={lr.id}>
                    <TableCell className="text-xs whitespace-nowrap">
                      {fmtDate(lr.resultedAt)}
                    </TableCell>
                    <TableCell className="text-sm font-medium">{lr.testName}</TableCell>
                    <TableCell className="text-sm">
                      {lr.resultValue ?? "—"}
                      {lr.unit ? ` ${lr.unit}` : ""}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {lr.referenceRange ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={labStatusVariant(lr.status)} className="text-xs">
                        {lr.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="p-4">
              <Empty>
                <EmptyHeader>
                  <EmptyTitle className="text-sm">No lab results</EmptyTitle>
                </EmptyHeader>
                <EmptyDescription>
                  Lab results ordered externally will appear here.
                </EmptyDescription>
              </Empty>
            </div>
          )}
        </CardPanel>
      </Card>

      {/* Imaging */}
      {imagingStudies.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Imaging studies</CardTitle>
          </CardHeader>
          <CardPanel className="gap-y-2">
            {imagingStudies.map((img) => (
              <div key={img.id} className="rounded-3xl border px-3 py-2.5 gap-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-muted-foreground">{img.title}</p>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="outline" className="text-xs">
                      {img.modality}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {img.status}
                    </Badge>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{fmtDate(img.performedAt)}</p>
                {img.reportSummary && (
                  <p className="text-xs text-muted-foreground border-t pt-1 mt-1">
                    {img.reportSummary}
                  </p>
                )}
              </div>
            ))}
          </CardPanel>
        </Card>
      )}
    </div>
  );
}
