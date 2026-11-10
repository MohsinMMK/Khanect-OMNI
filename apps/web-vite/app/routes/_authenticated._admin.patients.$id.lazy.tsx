import { createLazyFileRoute, useNavigate } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useQuery } from "@tanstack/react-query";
import { patientDetailQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { Tabs, TabsPanel, TabsList, TabsTab, Button } from "@khanect/ui";
import { useState } from "react";
import { ArrowLeftIcon, PrinterIcon } from "lucide-react";
import { PageSurface } from "../components/shell/PageSurface";
import {
  PatientDetailHeader,
  PatientInformationTab,
  AppointmentHistoryTab,
  NextTreatmentTab,
  MedicalRecordTab,
  type PatientWithUI,
} from "../components/patient";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_admin/patients/$id")({
  component: PatientDetailPage,
  pendingComponent: ContentSkeleton,
});

function PatientDetailPage() {
  const { id } = Route.useParams() as { id: string };
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("information");
  const [conditionNote, setConditionNote] = useState<string | null>(null);

  const { data: patient, isLoading } = useQuery({
    ...patientDetailQueryOptions(webRuntime, id),
    enabled: typeof window !== "undefined",
  });

  // Handle loading state
  if (isLoading || !patient) {
    return (
      <PageSurface>
        <ContentSkeleton />
      </PageSurface>
    );
  }

  // Merge server data with local UI state
  const patientWithUI: PatientWithUI = {
    ...patient,
    condition_note: conditionNote ?? undefined,
    // Mock data for demo if not present from server
    oral_habits: {
      last_dental_visit: "Less than 3 months ago",
      started_dental_care: "About 20 years old",
      teeth_wash_frequency: "Twice",
      uses_mouthwash: true,
      uses_floss: true,
      toothbrush_change_frequency: "Every 3 months",
      last_updated: "12 June 2022",
    },
    condition_questions: {
      has_uneven_jawline: false,
      has_braces: false,
      has_dental_implants: false,
    },
  };

  const handleCreateAppointment = () => {
    // Navigate to appointments page
    navigate({ to: "/" });
  };

  const handleUpdateCondition = (condition: string | null) => {
    setConditionNote(condition);
    // Intentionally local UI state for now; server persistence deferred
    if (import.meta.env.DEV) console.log("Updating condition:", condition);
  };

  return (
    <PageSurface>
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          className="w-fit gap-1 text-muted-foreground hover:text-foreground"
          onClick={() => navigate({ to: "/patients" })}
        >
          <ArrowLeftIcon data-icon="inline-end" />
          Back to patients
        </Button>
        <Button variant="outline" size="sm" className="gap-1.5" onClick={() => window.print()}>
          <PrinterIcon data-icon="inline-end" />
          Print
        </Button>
      </div>
      {/* Patient Header */}
      <PatientDetailHeader
        patient={patientWithUI}
        onCreateAppointment={handleCreateAppointment}
        onUpdateCondition={handleUpdateCondition}
      />

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        {/* TODO(v0.8): Add vitals, lab_results, timeline tabs — currently only provider workspace has these */}
        <TabsList variant="underline" className="w-full justify-start">
          <TabsTab value="information">
            Patient Information
          </TabsTab>
          <TabsTab value="appointments">
            Appointment History
          </TabsTab>
          <TabsTab value="treatment">
            Next Treatment
          </TabsTab>
          <TabsTab value="records">
            Medical Record
          </TabsTab>
        </TabsList>

        <TabsPanel value="information" className="mt-6">
          <PatientInformationTab patient={patientWithUI} />
        </TabsPanel>

        <TabsPanel value="appointments" className="mt-6">
          <AppointmentHistoryTab patient={patientWithUI} />
        </TabsPanel>

        <TabsPanel value="treatment" className="mt-6">
          <NextTreatmentTab patient={patientWithUI} />
        </TabsPanel>

        <TabsPanel value="records" className="mt-6">
          <MedicalRecordTab patient={patientWithUI} />
        </TabsPanel>
      </Tabs>
    </PageSurface>
  );
}
