"use client";

import type { PatientRecordDetail } from "@khanect/data-layer";
import { CalendarIcon, HeartPulseIcon, NotepadTextIcon, StethoscopeIcon } from "lucide-react";
import { DataCard } from "@/components/shell/page-kit";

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
    <DataCard title="Recent activity">
      {events.length === 0 ? (
        <p className="text-xs text-muted-foreground">No recent activity.</p>
      ) : (
        <ol aria-label="Recent activity" className="flex flex-col gap-2">
          {events.map((ev) => {
            const Icon = ICONS[ev.kind];
            return (
              <li key={ev.id} className="flex items-start gap-2 text-xs">
                <Icon className="size-3.5 mt-0.5 shrink-0 text-muted-foreground" aria-hidden />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-muted-foreground">{ev.label}</span>
                  <time dateTime={ev.occurredAt} className="text-muted-foreground">
                    {new Date(ev.occurredAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                    })}
                  </time>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </DataCard>
  );
}
