"use client";

import type { PatientRecordDetail, PatientMedication } from "@khanect/data-layer";
import {
  CommandMenuDialog,
  type CommandMenuGroup,
  type CommandMenuItem,
} from "@/components/command-palette/CommandPalette";
import type { WorkspaceTab } from "./PatientWorkspace";
import {
  ArrowLeftIcon,
  BedIcon,
  CalendarIcon,
  ChartColumnIcon,
  ClipboardListIcon,
  FlaskConicalIcon,
  HeartPulseIcon,
  IndianRupeeIcon,
  NotepadTextIcon,
  PillIcon,
  SendIcon,
  StethoscopeIcon,
  UploadIcon,
  UserIcon,
} from "lucide-react";

interface PatientCommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: PatientRecordDetail;
  medications: PatientMedication[];
  onGoTab: (tab: WorkspaceTab) => void;
  onRecordVitals: () => void;
  onNewNote: () => void;
  onAddDiagnosis: () => void;
  onPrescribe: () => void;
  onBack: () => void;
  onUploadDoc: () => void;
  onNewAppointment: () => void;
  onNewLabOrder?: () => void;
  onCreateReferral?: () => void;
}

export function PatientCommandPalette({
  open,
  onOpenChange,
  record,
  medications,
  onGoTab,
  onRecordVitals,
  onNewNote,
  onAddDiagnosis,
  onPrescribe,
  onBack,
  onUploadDoc,
  onNewAppointment,
  onNewLabOrder,
  onCreateReferral,
}: PatientCommandPaletteProps) {
  function run(fn: () => void) {
    onOpenChange(false);
    fn();
  }

  function copy(text: string) {
    void navigator.clipboard.writeText(text);
    onOpenChange(false);
  }

  const patient = record.patient;
  const patientName = `${patient.first_name} ${patient.last_name}`;

  const goTab = (tab: WorkspaceTab) => () => run(() => onGoTab(tab));

  const actionItems: CommandMenuItem[] = [
    {
      value: "record-vitals",
      label: "Record vitals",
      icon: HeartPulseIcon,
      onSelect: () => run(onRecordVitals),
    },
    {
      value: "new-note",
      label: "New clinical note",
      icon: NotepadTextIcon,
      onSelect: () => run(onNewNote),
    },
    {
      value: "add-diagnosis",
      label: "Add diagnosis",
      icon: StethoscopeIcon,
      onSelect: () => run(onAddDiagnosis),
    },
    {
      value: "prescribe",
      label: "Prescribe medication",
      icon: PillIcon,
      onSelect: () => run(onPrescribe),
    },
    {
      value: "upload-document",
      label: "Upload document",
      icon: UploadIcon,
      onSelect: () => run(onUploadDoc),
    },
    {
      value: "new-appointment",
      label: "New appointment",
      icon: CalendarIcon,
      onSelect: () => run(onNewAppointment),
    },
  ];
  if (onNewLabOrder) {
    actionItems.push({
      value: "new-lab-order",
      label: "New lab order",
      icon: FlaskConicalIcon,
      onSelect: () => run(onNewLabOrder),
    });
  }
  if (onCreateReferral) {
    actionItems.push({
      value: "refer-patient",
      label: "Refer patient",
      icon: SendIcon,
      onSelect: () => run(onCreateReferral),
    });
  }

  // Search in record — diagnoses + medications + notes
  const recordItems: CommandMenuItem[] = [
    ...record.diagnoses.map((dx) => ({
      value: `diagnosis-${dx.id}`,
      label: dx.label,
      meta: dx.code ?? undefined,
      icon: StethoscopeIcon,
      onSelect: goTab("clinical"),
    })),
    ...medications.map((med) => ({
      value: `medication-${med.id}`,
      // Dosage is optional (null or missing): never render "Paracetamol null".
      label: med.dosage ? `${med.name} ${med.dosage}` : med.name,
      icon: PillIcon,
      onSelect: goTab("clinical"),
    })),
    ...record.clinicalNotes.slice(0, 5).map((note) => ({
      value: `note-${note.id}`,
      label: note.title,
      icon: NotepadTextIcon,
      onSelect: goTab("notes"),
    })),
  ];

  const copyItems: CommandMenuItem[] = [
    {
      value: "copy-patient-id",
      label: "Copy patient ID",
      icon: UserIcon,
      onSelect: () => copy(patient.id),
    },
  ];
  if (patient.phone) {
    const phone = patient.phone;
    copyItems.push({
      value: "copy-phone",
      label: "Copy phone number",
      onSelect: () => copy(phone),
    });
  }

  const groups: CommandMenuGroup[] = [
    {
      value: "navigate",
      label: "Navigate",
      items: [
        { value: "tab-summary", label: "Summary", icon: ChartColumnIcon, onSelect: goTab("summary") },
        {
          value: "tab-clinical",
          label: "Clinical",
          icon: StethoscopeIcon,
          onSelect: goTab("clinical"),
        },
        { value: "tab-vitals", label: "Vitals", icon: HeartPulseIcon, onSelect: goTab("vitals") },
        {
          value: "tab-notes",
          label: "Clinical Notes",
          icon: NotepadTextIcon,
          onSelect: goTab("notes"),
        },
        {
          value: "tab-visits",
          label: "Visits & Orders",
          icon: ClipboardListIcon,
          onSelect: goTab("visits"),
        },
        {
          value: "tab-billing",
          label: "Billing",
          icon: IndianRupeeIcon,
          onSelect: goTab("billing"),
        },
        {
          value: "tab-lab-results",
          label: "Lab Results",
          icon: FlaskConicalIcon,
          onSelect: goTab("lab_results"),
        },
        { value: "tab-admission", label: "Admission", icon: BedIcon, onSelect: goTab("admission") },
      ],
    },
    { value: "actions", label: "Actions", items: actionItems },
    ...(recordItems.length > 0
      ? [{ value: "in-record", label: "In this record", items: recordItems }]
      : []),
    { value: "copy", label: "Copy", items: copyItems },
    {
      value: "back",
      items: [
        {
          value: "back-to-list",
          label: "Back to patients list",
          icon: ArrowLeftIcon,
          onSelect: () => run(onBack),
        },
      ],
    },
  ];

  return (
    <CommandMenuDialog
      open={open}
      onOpenChange={onOpenChange}
      groups={groups}
      label="Patient command palette"
      placeholder={`Search ${patientName}'s record…`}
    />
  );
}
