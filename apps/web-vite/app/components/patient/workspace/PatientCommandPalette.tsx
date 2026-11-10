"use client";

import { Fragment } from "react";
import {
  Command,
  CommandCollection,
  CommandDialog,
  CommandDialogPopup,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPanel,
  CommandSeparator,
} from "@khanect/ui";
import type { PatientRecordDetail, PatientMedication } from "@khanect/data-layer";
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
  type LucideIcon,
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

/**
 * One palette entry. `label` is the searchable text (Base UI Autocomplete
 * filters on it); `text` is what is rendered when it differs from `label`
 * (e.g. a diagnosis whose code is shown separately but still searchable).
 */
interface PaletteItem {
  value: string;
  label: string;
  text?: string;
  /** Secondary detail rendered after the label (e.g. a diagnosis code). */
  meta?: string;
  icon?: LucideIcon;
  muted?: boolean;
  onSelect: () => void;
}

interface PaletteGroup {
  value: string;
  heading?: string;
  items: PaletteItem[];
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

  const actionItems: PaletteItem[] = [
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
  const recordItems: PaletteItem[] = [
    ...record.diagnoses.map((dx) => ({
      value: `diagnosis-${dx.id}`,
      label: dx.code ? `${dx.label} ${dx.code}` : dx.label,
      text: dx.label,
      meta: dx.code ?? undefined,
      icon: StethoscopeIcon,
      muted: true,
      onSelect: goTab("clinical"),
    })),
    ...medications.map((med) => ({
      value: `medication-${med.id}`,
      label: `${med.name} ${med.dosage}`,
      icon: PillIcon,
      muted: true,
      onSelect: goTab("clinical"),
    })),
    ...record.clinicalNotes.slice(0, 5).map((note) => ({
      value: `note-${note.id}`,
      label: note.title,
      icon: NotepadTextIcon,
      muted: true,
      onSelect: goTab("notes"),
    })),
  ];

  const copyItems: PaletteItem[] = [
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

  const groups: PaletteGroup[] = [
    {
      value: "navigate",
      heading: "Navigate",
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
    { value: "actions", heading: "Actions", items: actionItems },
    ...(recordItems.length > 0
      ? [{ value: "in-record", heading: "In this record", items: recordItems }]
      : []),
    { value: "copy", heading: "Copy", items: copyItems },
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

  const lastGroupValue = groups[groups.length - 1]?.value;

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandDialogPopup aria-label="Patient command palette">
        <Command items={groups}>
          <CommandInput placeholder={`Search ${patientName}'s record…`} />
          <CommandPanel>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandList>
              {(group: PaletteGroup) => (
                <Fragment key={group.value}>
                  <CommandGroup items={group.items}>
                    {group.heading ? <CommandGroupLabel>{group.heading}</CommandGroupLabel> : null}
                    <CommandCollection>
                      {(item: PaletteItem) => {
                        const Icon = item.icon;
                        return (
                          <CommandItem key={item.value} value={item.value} onClick={item.onSelect} className="gap-2">
                            {Icon ? (
                              <Icon
                                aria-hidden
                                className={
                                  item.muted ? "size-4 text-muted-foreground" : "size-4"
                                }
                              />
                            ) : null}
                            <span className="flex-1">{item.text ?? item.label}</span>
                            {item.meta ? (
                              <span className="text-xs text-muted-foreground">{item.meta}</span>
                            ) : null}
                          </CommandItem>
                        );
                      }}
                    </CommandCollection>
                  </CommandGroup>
                  {group.value !== lastGroupValue ? <CommandSeparator /> : null}
                </Fragment>
              )}
            </CommandList>
          </CommandPanel>
        </Command>
      </CommandDialogPopup>
    </CommandDialog>
  );
}
