"use client";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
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

  const patient = record.patient;
  const patientName = `${patient.first_name} ${patient.last_name}`;

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder={`Search ${patientName}'s record…`} />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Navigate">
          <CommandItem onSelect={() => run(() => onGoTab("summary"))}>
            <ChartColumnIcon className="mr-2 size-4" />
            Summary
          </CommandItem>
          <CommandItem onSelect={() => run(() => onGoTab("clinical"))}>
            <StethoscopeIcon className="mr-2 size-4" />
            Clinical
          </CommandItem>
          <CommandItem onSelect={() => run(() => onGoTab("vitals"))}>
            <HeartPulseIcon className="mr-2 size-4" />
            Vitals
          </CommandItem>
          <CommandItem onSelect={() => run(() => onGoTab("notes"))}>
            <NotepadTextIcon className="mr-2 size-4" />
            Clinical Notes
          </CommandItem>
          <CommandItem onSelect={() => run(() => onGoTab("visits"))}>
            <ClipboardListIcon className="mr-2 size-4" />
            Visits &amp; Orders
          </CommandItem>
          <CommandItem onSelect={() => run(() => onGoTab("billing"))}>
            <IndianRupeeIcon className="mr-2 size-4" />
            Billing
          </CommandItem>
          <CommandItem onSelect={() => run(() => onGoTab("lab_results"))}>
            <FlaskConicalIcon className="mr-2 size-4" />
            Lab Results
          </CommandItem>
          <CommandItem onSelect={() => run(() => onGoTab("admission"))}>
            <BedIcon className="mr-2 size-4" />
            Admission
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Actions">
          <CommandItem onSelect={() => run(onRecordVitals)}>
            <HeartPulseIcon className="mr-2 size-4" />
            Record vitals
          </CommandItem>
          <CommandItem onSelect={() => run(onNewNote)}>
            <NotepadTextIcon className="mr-2 size-4" />
            New clinical note
          </CommandItem>
          <CommandItem onSelect={() => run(onAddDiagnosis)}>
            <StethoscopeIcon className="mr-2 size-4" />
            Add diagnosis
          </CommandItem>
          <CommandItem onSelect={() => run(onPrescribe)}>
            <PillIcon className="mr-2 size-4" />
            Prescribe medication
          </CommandItem>
          <CommandItem onSelect={() => run(onUploadDoc)}>
            <UploadIcon className="mr-2 size-4" aria-hidden />
            Upload document
          </CommandItem>
          <CommandItem onSelect={() => run(onNewAppointment)}>
            <CalendarIcon className="mr-2 size-4" aria-hidden />
            New appointment
          </CommandItem>
          {onNewLabOrder && (
            <CommandItem onSelect={() => run(onNewLabOrder)}>
              <FlaskConicalIcon className="mr-2 size-4" aria-hidden />
              New lab order
            </CommandItem>
          )}
          {onCreateReferral && (
            <CommandItem onSelect={() => run(onCreateReferral)}>
              <SendIcon className="mr-2 size-4" aria-hidden />
              Refer patient
            </CommandItem>
          )}
        </CommandGroup>

        <CommandSeparator />

        {/* Search in record — diagnoses + notes + medications */}
        {(record.diagnoses.length > 0 ||
          record.clinicalNotes.length > 0 ||
          medications.length > 0) && (
          <CommandGroup heading="In this record">
            {record.diagnoses.map((dx) => (
              <CommandItem key={dx.id} onSelect={() => run(() => onGoTab("clinical"))}>
                <StethoscopeIcon className="mr-2 size-4 text-muted-foreground" />
                {dx.label}
                {dx.code && <span className="ml-2 text-xs text-muted-foreground">{dx.code}</span>}
              </CommandItem>
            ))}
            {medications.map((med) => (
              <CommandItem key={med.id} onSelect={() => run(() => onGoTab("clinical"))}>
                <PillIcon className="mr-2 size-4 text-muted-foreground" />
                {med.name} {med.dosage}
              </CommandItem>
            ))}
            {record.clinicalNotes.slice(0, 5).map((note) => (
              <CommandItem key={note.id} onSelect={() => run(() => onGoTab("notes"))}>
                <NotepadTextIcon className="mr-2 size-4 text-muted-foreground" />
                {note.title}
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        <CommandSeparator />

        <CommandGroup heading="Copy">
          <CommandItem
            onSelect={() => {
              void navigator.clipboard.writeText(patient.id);
              onOpenChange(false);
            }}
          >
            <UserIcon className="mr-2 size-4" />
            Copy patient ID
          </CommandItem>
          {patient.phone && (
            <CommandItem
              onSelect={() => {
                void navigator.clipboard.writeText(patient.phone!);
                onOpenChange(false);
              }}
            >
              Copy phone number
            </CommandItem>
          )}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup>
          <CommandItem onSelect={() => run(onBack)}>
            <ArrowLeftIcon className="mr-2 size-4" />
            Back to patients list
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
