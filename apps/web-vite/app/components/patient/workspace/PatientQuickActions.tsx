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
  Flask,
  PaperPlaneRight,
} from "@/components/icons/phosphor";
import type { Icon } from "@/components/icons/phosphor";

interface PatientQuickActionsProps {
  onRecordVitals: () => void;
  onNewNote: () => void;
  onAddDiagnosis: () => void;
  onPrescribe: () => void;
  onEditPatient: () => void;
  onUploadDoc: () => void;
  onNewAppointment: () => void;
  onStartVideo?: () => void;
  onNewLabOrder?: () => void;
  onCreateReferral?: () => void;
}

interface ActionItem {
  label: string;
  icon: Icon;
  key:
    | "vitals"
    | "note"
    | "diagnosis"
    | "prescribe"
    | "upload"
    | "appt"
    | "edit"
    | "video"
    | "lab"
    | "referral";
  shortcut: string | undefined;
  variant: "default" | "outline";
  disabled?: boolean;
  title?: string;
}

const actions: ActionItem[] = [
  {
    label: "Record vitals",
    icon: Heartbeat,
    key: "vitals",
    shortcut: "V",
    variant: "default",
  },
  { label: "New note", icon: Note, key: "note", shortcut: "N", variant: "outline" },
  {
    label: "Add diagnosis",
    icon: Stethoscope,
    key: "diagnosis",
    shortcut: undefined,
    variant: "outline",
  },
  { label: "Prescribe", icon: Pill, key: "prescribe", shortcut: undefined, variant: "outline" },
  {
    label: "Upload document",
    icon: UploadSimple,
    key: "upload",
    shortcut: undefined,
    variant: "outline",
  },
  {
    label: "New appointment",
    icon: Calendar,
    key: "appt",
    shortcut: undefined,
    variant: "outline",
  },
  {
    label: "Edit patient",
    icon: PencilSimple,
    key: "edit",
    shortcut: undefined,
    variant: "outline",
  },
  {
    label: "Start video",
    icon: VideoCamera,
    key: "video",
    shortcut: undefined,
    variant: "outline",
  },
  {
    label: "New lab order",
    icon: Flask,
    key: "lab",
    shortcut: undefined,
    variant: "outline",
  },
  {
    label: "Refer patient",
    icon: PaperPlaneRight,
    key: "referral",
    shortcut: undefined,
    variant: "outline",
  },
];

export function PatientQuickActions({
  onRecordVitals,
  onNewNote,
  onAddDiagnosis,
  onPrescribe,
  onEditPatient,
  onUploadDoc,
  onNewAppointment,
  onStartVideo,
  onNewLabOrder,
  onCreateReferral,
}: PatientQuickActionsProps) {
  const handlers: Record<string, (() => void) | undefined> = {
    vitals: onRecordVitals,
    note: onNewNote,
    diagnosis: onAddDiagnosis,
    prescribe: onPrescribe,
    upload: onUploadDoc,
    appt: onNewAppointment,
    edit: onEditPatient,
    video: onStartVideo,
    lab: onNewLabOrder,
    referral: onCreateReferral,
  };

  return (
    <Card className="rounded-2xl">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Quick actions
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 gap-y-1.5">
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
              <kbd className="pointer-events-none ml-auto inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-xs font-medium opacity-60">
                {shortcut}
              </kbd>
            )}
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
