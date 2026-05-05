"use client";

import { useState, useCallback, Suspense, lazy } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { PatientRecordDetail, PatientMedication } from "@khanect/data-layer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@khanect/ui";
import { PatientIdentityRail } from "./PatientIdentityRail";
import { PatientQuickActions } from "./PatientQuickActions";
import { PatientTimelineFeed } from "./PatientTimelineFeed";
import { PatientBreadcrumb } from "./PatientBreadcrumb";
import { PatientAllergyBanner } from "./PatientAllergyBanner";
import { PatientCommandPalette } from "./PatientCommandPalette";
import { useKeyboardShortcuts } from "./useKeyboardShortcuts";
import { KeyboardShortcutHelpDialog } from "./KeyboardShortcutHelpDialog";
import { SummaryTab } from "../tabs/SummaryTab";
import { ClinicalTab } from "../tabs/ClinicalTab";
import { VitalsTab } from "../tabs/VitalsTab";
import { NotesTab } from "../tabs/NotesTab";
import { ClinicalNotesTab } from "../tabs/ClinicalNotesTab";
import { VisitsOrdersTab } from "../tabs/VisitsOrdersTab";
import { BillingTab } from "../tabs/BillingTab";
import { AdmissionTab } from "../tabs/AdmissionTab";
import { HealthTimeline } from "../tabs/HealthTimeline";
import { LabResultsTab } from "../tabs/LabResultsTab";
import { RecordVitalsDialog } from "../modals/RecordVitalsDialog";
import { NewClinicalNoteDialog } from "../modals/NewClinicalNoteDialog";
import { AddDiagnosisDialog } from "../modals/AddDiagnosisDialog";
import { PrescribeMedicationDialog } from "../modals/PrescribeMedicationDialog";
import { EditPatientDialog } from "../modals/EditPatientDialog";
import { UploadDocumentDialog } from "../modals/UploadDocumentDialog";
const VideoCallDialog = lazy(() =>
  import("../modals/VideoCallDialog").then((m) => ({ default: m.VideoCallDialog })),
);
import { NewAppointmentDialog } from "../modals/NewAppointmentDialog";
import { NewLabOrderDialog } from "../modals/NewLabOrderDialog";
import { CreateReferralModal } from "../../referrals/CreateReferralModal";
import type { DataLayerRuntime } from "@khanect/data-layer";
import type { PatientBillingSummaryResult } from "../../../lib/server/billing-data";

export type WorkspaceTab =
  | "summary"
  | "clinical"
  | "vitals"
  | "notes"
  | "clinical_notes"
  | "visits"
  | "billing"
  | "lab_results"
  | "admission"
  | "timeline";

interface PatientWorkspaceProps {
  record: PatientRecordDetail;
  medications: PatientMedication[];
  billingSummary?: PatientBillingSummaryResult | null;
  runtime: DataLayerRuntime;
  currentUserId?: string | null;
}

export function PatientWorkspace({
  record,
  medications,
  billingSummary,
  runtime,
  currentUserId,
}: PatientWorkspaceProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("summary");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [vitalsOpen, setVitalsOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [diagnosisOpen, setDiagnosisOpen] = useState(false);
  const [prescribeOpen, setPrescribeOpen] = useState(false);
  const [editPatientOpen, setEditPatientOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [appointmentOpen, setAppointmentOpen] = useState(false);
  const [labOrderOpen, setLabOrderOpen] = useState(false);
  const [referralOpen, setReferralOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const goBack = useCallback(
    () => navigate({ to: "/provider/patients" as never, search: {} as never }),
    [navigate],
  );

  useKeyboardShortcuts({
    onGoTab: setActiveTab,
    onNewNote: () => setNoteOpen(true),
    onRecordVitals: () => setVitalsOpen(true),
    onOpenPalette: () => setPaletteOpen(true),
    onOpenHelp: () => setHelpOpen(true),
  });

  const patientId = record.patient.id;
  const hasAllergies = Boolean(record.patient.allergies);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Top bar */}
      <PatientBreadcrumb
        patientName={`${record.patient.first_name} ${record.patient.last_name}`}
        onBack={goBack}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      {hasAllergies && <PatientAllergyBanner allergies={record.patient.allergies!} />}

      {/* 3-column layout */}
      <div className="flex flex-1 gap-4 px-4 pb-6 pt-2 max-w-screen-2xl mx-auto w-full items-start">
        {/* Left: Identity rail */}
        <aside className="hidden lg:flex flex-col w-[280px] shrink-0 sticky top-[72px] self-start motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-2 motion-safe:duration-300">
          <PatientIdentityRail
            patient={record.patient}
            diagnoses={record.diagnoses}
            onEditPatient={() => setEditPatientOpen(true)}
          />
        </aside>

        {/* Centre: Main tabs */}
        <main className="flex-1 min-w-0 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300 motion-safe:[animation-delay:50ms]">
          {/* Mobile identity card */}
          <div className="lg:hidden mb-4">
            <PatientIdentityRail
              patient={record.patient}
              diagnoses={record.diagnoses}
              onEditPatient={() => setEditPatientOpen(true)}
              compact
            />
          </div>

          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as WorkspaceTab)}
            className="w-full"
          >
            <TabsList className="w-full overflow-x-auto justify-start mb-4 h-auto flex-wrap gap-1">
              <TabsTrigger value="summary">Summary</TabsTrigger>
              <TabsTrigger value="clinical">Clinical</TabsTrigger>
              <TabsTrigger value="vitals">Vitals</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
              <TabsTrigger value="clinical_notes">Clinical Notes</TabsTrigger>
              <TabsTrigger value="visits">Visits &amp; Orders</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
              <TabsTrigger value="lab_results">Lab</TabsTrigger>
              <TabsTrigger value="admission">Admission</TabsTrigger>
              <TabsTrigger value="timeline">Timeline</TabsTrigger>
            </TabsList>

            <TabsContent
              value="summary"
              className="mt-0 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-200"
            >
              <SummaryTab record={record} onTabChange={setActiveTab} runtime={runtime} />
            </TabsContent>
            <TabsContent
              value="clinical"
              className="mt-0 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-200"
            >
              <ClinicalTab
                record={record}
                medications={medications}
                runtime={runtime}
                onAddDiagnosis={() => setDiagnosisOpen(true)}
                onPrescribe={() => setPrescribeOpen(true)}
              />
            </TabsContent>
            <TabsContent
              value="vitals"
              className="mt-0 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-200"
            >
              <VitalsTab
                record={record}
                runtime={runtime}
                onRecordVitals={() => setVitalsOpen(true)}
              />
            </TabsContent>
            <TabsContent
              value="notes"
              className="mt-0 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-200"
            >
              <NotesTab
                record={record}
                runtime={runtime}
                currentUserId={currentUserId}
                onNewNote={() => setNoteOpen(true)}
              />
            </TabsContent>
            <TabsContent
              value="clinical_notes"
              className="mt-0 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-200"
            >
              <ClinicalNotesTab />
            </TabsContent>
            <TabsContent
              value="visits"
              className="mt-0 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-200"
            >
              <VisitsOrdersTab record={record} />
            </TabsContent>
            <TabsContent
              value="billing"
              className="mt-0 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-200"
            >
              <BillingTab data={billingSummary} />
            </TabsContent>
            <TabsContent
              value="lab_results"
              className="mt-0 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-200"
            >
              <Suspense
                fallback={
                  <div className="p-4 text-sm text-muted-foreground">Loading lab results...</div>
                }
              >
                <LabResultsTab
                  patientId={patientId}
                  runtime={runtime}
                  onCreateOrder={() => setLabOrderOpen(true)}
                />
              </Suspense>
            </TabsContent>
            <TabsContent
              value="admission"
              className="mt-0 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-200"
            >
              <AdmissionTab patientId={patientId} runtime={runtime} />
            </TabsContent>
            <TabsContent
              value="timeline"
              className="mt-0 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-200"
            >
              <HealthTimeline patientId={patientId} runtime={runtime} />
            </TabsContent>
          </Tabs>
        </main>

        {/* Right: Quick actions */}
        <aside className="hidden xl:flex flex-col w-[260px] shrink-0 sticky top-[72px] self-start gap-3 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300 motion-safe:[animation-delay:100ms]">
          <PatientQuickActions
            onRecordVitals={() => setVitalsOpen(true)}
            onNewNote={() => setNoteOpen(true)}
            onAddDiagnosis={() => setDiagnosisOpen(true)}
            onPrescribe={() => setPrescribeOpen(true)}
            onEditPatient={() => setEditPatientOpen(true)}
            onUploadDoc={() => setUploadOpen(true)}
            onStartVideo={() => setVideoOpen(true)}
            onNewAppointment={() => setAppointmentOpen(true)}
            onNewLabOrder={() => setLabOrderOpen(true)}
            onCreateReferral={() => setReferralOpen(true)}
          />
          <PatientTimelineFeed record={record} />
        </aside>
      </div>

      {/* Modals */}
      <RecordVitalsDialog
        open={vitalsOpen}
        onOpenChange={setVitalsOpen}
        patientId={patientId}
        runtime={runtime}
      />
      <NewClinicalNoteDialog
        open={noteOpen}
        onOpenChange={setNoteOpen}
        patientId={patientId}
        runtime={runtime}
      />
      <AddDiagnosisDialog
        open={diagnosisOpen}
        onOpenChange={setDiagnosisOpen}
        patientId={patientId}
        runtime={runtime}
      />
      <PrescribeMedicationDialog
        open={prescribeOpen}
        onOpenChange={setPrescribeOpen}
        patientId={patientId}
        runtime={runtime}
      />
      <EditPatientDialog
        open={editPatientOpen}
        onOpenChange={setEditPatientOpen}
        patient={record.patient}
        runtime={runtime}
      />
      <UploadDocumentDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        patientId={patientId}
        runtime={runtime}
      />
      <Suspense fallback={null}>
        <VideoCallDialog
          open={videoOpen}
          onOpenChange={setVideoOpen}
          patientId={patientId}
          patientName={`${record.patient.first_name} ${record.patient.last_name}`}
        />
      </Suspense>
      <NewAppointmentDialog
        open={appointmentOpen}
        onOpenChange={setAppointmentOpen}
        patientId={patientId}
        runtime={runtime}
      />
      <NewLabOrderDialog
        open={labOrderOpen}
        onOpenChange={setLabOrderOpen}
        patientId={patientId}
        patientName={`${record.patient.first_name} ${record.patient.last_name}`}
        runtime={runtime}
      />
      {referralOpen && (
        <CreateReferralModal
          patientId={patientId}
          patientName={`${record.patient.first_name} ${record.patient.last_name}`}
          onClose={() => setReferralOpen(false)}
          runtime={runtime}
        />
      )}

      <KeyboardShortcutHelpDialog open={helpOpen} onOpenChange={setHelpOpen} />

      <PatientCommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        record={record}
        medications={medications}
        onGoTab={setActiveTab}
        onRecordVitals={() => setVitalsOpen(true)}
        onNewNote={() => setNoteOpen(true)}
        onAddDiagnosis={() => setDiagnosisOpen(true)}
        onPrescribe={() => setPrescribeOpen(true)}
        onBack={goBack}
        onUploadDoc={() => setUploadOpen(true)}
        onNewAppointment={() => setAppointmentOpen(true)}
        onNewLabOrder={() => setLabOrderOpen(true)}
        onCreateReferral={() => setReferralOpen(true)}
      />
    </div>
  );
}
