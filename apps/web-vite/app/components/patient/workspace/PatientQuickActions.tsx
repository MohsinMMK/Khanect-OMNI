"use client";

import { Button, Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import {
  CalendarIcon,
  FlaskConicalIcon,
  HeartPulseIcon,
  type LucideIcon,
  NotepadTextIcon,
  PencilLineIcon,
  PillIcon,
  SendIcon,
  StethoscopeIcon,
  UploadIcon,
  VideoIcon,
} from "lucide-react";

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
  icon: LucideIcon;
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
    icon: HeartPulseIcon,
    key: "vitals",
    shortcut: "V",
    variant: "default",
  },
  { label: "New note", icon: NotepadTextIcon, key: "note", shortcut: "N", variant: "outline" },
  {
    label: "Add diagnosis",
    icon: StethoscopeIcon,
    key: "diagnosis",
    shortcut: undefined,
    variant: "outline",
  },
  { label: "Prescribe", icon: PillIcon, key: "prescribe", shortcut: undefined, variant: "outline" },
  {
    label: "Upload document",
    icon: UploadIcon,
    key: "upload",
    shortcut: undefined,
    variant: "outline",
  },
  {
    label: "New appointment",
    icon: CalendarIcon,
    key: "appt",
    shortcut: undefined,
    variant: "outline",
  },
  {
    label: "Edit patient",
    icon: PencilLineIcon,
    key: "edit",
    shortcut: undefined,
    variant: "outline",
  },
  {
    label: "Start video",
    icon: VideoIcon,
    key: "video",
    shortcut: undefined,
    variant: "outline",
  },
  {
    label: "New lab order",
    icon: FlaskConicalIcon,
    key: "lab",
    shortcut: undefined,
    variant: "outline",
  },
  {
    label: "Refer patient",
    icon: SendIcon,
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
            <Icon data-icon="inline-start" />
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
