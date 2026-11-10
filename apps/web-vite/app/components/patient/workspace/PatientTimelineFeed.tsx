"use client";

import type { PatientRecordDetail } from "@khanect/data-layer";
import { Card, CardPanel, CardHeader, CardTitle } from "@khanect/ui";
import { CalendarIcon, HeartPulseIcon, NotepadTextIcon, StethoscopeIcon } from "lucide-react";

interface Props {
  record: PatientRecordDetail;
}

interface TimelineEvent {
  id: string;
  kind: "vital" | "note" | "diagnosis" | "appointment";
  label: string;
  occurredAt: string;
}

export function PatientTimelineFeed({ record }: Props) {
  const events: TimelineEvent[] = [
    ...record.vitals.map((v) => ({
      id: `v-${v.id}`,
      kind: "vital" as const,
      label: "Vitals recorded",
      occurredAt: v.recordedAt,
    })),
    ...record.clinicalNotes.map((n) => ({
      id: `n-${n.id}`,
      kind: "note" as const,
      label: n.title,
      occurredAt: n.recordedAt,
    })),
    ...record.diagnoses.map((d) => ({
      id: `d-${d.id}`,
      kind: "diagnosis" as const,
      label: d.label,
      occurredAt: d.recordedAt,
    })),
    ...record.appointments.map((a) => ({
      id: `a-${a.id}`,
      kind: "appointment" as const,
      label: a.reason ?? "Appointment",
      occurredAt: a.scheduled_at,
    })),
  ]
    .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime())
    .slice(0, 6);

  const ICONS = { vital: HeartPulseIcon, note: NotepadTextIcon, diagnosis: StethoscopeIcon, appointment: CalendarIcon };

  return (
    <Card className="rounded-2xl">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Recent activity
        </CardTitle>
      </CardHeader>
      <CardPanel className="px-4 pb-4 gap-y-2">
        {events.length === 0 ? (
          <p className="text-xs text-muted-foreground">No recent activity.</p>
        ) : (
          events.map((ev) => {
            const Icon = ICONS[ev.kind];
            return (
              <div key={ev.id} className="flex items-start gap-2 text-xs">
                <Icon className="size-3.5 mt-0.5 shrink-0 text-muted-foreground" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-muted-foreground">{ev.label}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {new Date(ev.occurredAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                    })}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </CardPanel>
    </Card>
  );
}
