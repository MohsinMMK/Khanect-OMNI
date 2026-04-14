"use client";

import { Button, Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import {
  Heartbeat,
  Note,
  Stethoscope,
  Pill,
  PencilSimple,
  Calendar,
  VideoCamera,
  UploadSimple,
} from "@phosphor-icons/react";

interface PatientQuickActionsProps {
  onRecordVitals: () => void;
  onNewNote: () => void;
  onAddDiagnosis: () => void;
  onPrescribe: () => void;
  onEditPatient: () => void;
  onUploadDoc: () => void;
  onNewAppointment: () => void;
}

const actions = [
  {
    label: "Record vitals",
    icon: Heartbeat,
    key: "vitals" as const,
    shortcut: "V",
    variant: "default" as const,
  },
  { label: "New note",        icon: Note,         key: "note"      as const, shortcut: "N", variant: "outline" as const },
  { label: "Add diagnosis",   icon: Stethoscope,  key: "diagnosis" as const, shortcut: undefined, variant: "outline" as const },
  { label: "Prescribe",       icon: Pill,         key: "prescribe" as const, shortcut: undefined, variant: "outline" as const },
  { label: "Upload document", icon: UploadSimple, key: "upload"    as const, shortcut: undefined, variant: "outline" as const },
  { label: "New appointment", icon: Calendar,     key: "appt"      as const, shortcut: undefined, variant: "outline" as const },
  { label: "Edit patient",    icon: PencilSimple, key: "edit"      as const, shortcut: undefined, variant: "outline" as const },
  { label: "Start video",     icon: VideoCamera,  key: "video"     as const, shortcut: undefined, variant: "outline" as const, disabled: true, title: "Voice consult — coming soon" },
];

export function PatientQuickActions({
  onRecordVitals,
  onNewNote,
  onAddDiagnosis,
  onPrescribe,
  onEditPatient,
  onUploadDoc,
  onNewAppointment,
}: PatientQuickActionsProps) {
  const handlers: Record<string, (() => void) | undefined> = {
    vitals: onRecordVitals,
    note: onNewNote,
    diagnosis: onAddDiagnosis,
    prescribe: onPrescribe,
    upload: onUploadDoc,
    appt: onNewAppointment,
    edit: onEditPatient,
  };

  return (
    <Card className="rounded-2xl">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Quick actions
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-1.5">
        {actions.map(({ label, icon: Icon, key, shortcut, variant, disabled, title }) => (
          <Button
            key={key}
            variant={variant}
            size="sm"
            className="w-full justify-start gap-2 text-left h-9"
            onClick={handlers[key]}
            disabled={disabled}
            title={title}
          >
            <Icon className="size-4 shrink-0" />
            <span className="flex-1">{label}</span>
            {shortcut && (
              <kbd className="pointer-events-none ml-auto inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-60">
                {shortcut}
              </kbd>
            )}
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
