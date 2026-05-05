import { createLazyFileRoute, useNavigate } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useQuery } from "@tanstack/react-query";
import { patientDetailQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { Tabs, TabsContent, TabsList, TabsTrigger, Button } from "@khanect/ui";
import { useState } from "react";
import { ArrowLeft, Printer } from "@/components/icons/phosphor";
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
      <div className="flex flex-col gap-6 p-4">
        <ContentSkeleton />
      </div>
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
    <div className="flex flex-col gap-6 p-4">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          className="w-fit gap-1 text-muted-foreground hover:text-foreground"
          onClick={() => navigate({ to: "/patients" })}
        >
          <ArrowLeft className="size-4" />
          Back to patients
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => window.print()}
        >
          <Printer className="size-4" />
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
        <TabsList className="w-full justify-start bg-transparent border-b rounded-none h-auto p-0 gap-6">
          <TabsTrigger
            value="information"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none py-3 px-1"
          >
            Patient Information
          </TabsTrigger>
          <TabsTrigger
            value="appointments"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none py-3 px-1"
          >
            Appointment History
          </TabsTrigger>
          <TabsTrigger
            value="treatment"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none py-3 px-1"
          >
            Next Treatment
          </TabsTrigger>
          <TabsTrigger
            value="records"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none py-3 px-1"
          >
            Medical Record
          </TabsTrigger>
        </TabsList>

        <TabsContent value="information" className="mt-6">
          <PatientInformationTab patient={patientWithUI} />
        </TabsContent>

        <TabsContent value="appointments" className="mt-6">
          <AppointmentHistoryTab patient={patientWithUI} />
        </TabsContent>

        <TabsContent value="treatment" className="mt-6">
          <NextTreatmentTab patient={patientWithUI} />
        </TabsContent>

        <TabsContent value="records" className="mt-6">
          <MedicalRecordTab patient={patientWithUI} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
