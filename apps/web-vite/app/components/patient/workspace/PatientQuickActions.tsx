"use client";

import { Button, Kbd } from "@khanect/ui";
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
import { DataCard } from "@/components/shell/page-kit";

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
    <DataCard title="Quick actions" contentClassName="flex flex-col gap-1.5">
      {actions.map(({ label, icon: Icon, key, shortcut, variant, disabled, title }) => (
        <Button
          key={key}
          variant={variant}
          size="sm"
          className="w-full justify-start"
          onClick={handlers[key]}
          disabled={disabled}
          title={title}
        >
          <Icon data-icon="inline-start" />
          <span className="flex-1 text-start">{label}</span>
          {shortcut && <Kbd>{shortcut}</Kbd>}
        </Button>
      ))}
    </DataCard>
  );
}
