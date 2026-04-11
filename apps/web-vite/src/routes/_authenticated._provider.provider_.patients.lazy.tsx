import { createLazyFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { patientsListQueryOptions, type Patient, type PatientDetail } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { PatientViewSheet } from "../components/patient";
import { PatientsTable } from "../components/tables/patients-table";
import { Input } from "@khanect/ui";
import { MagnifyingGlass } from "@/components/icons/phosphor";
import { useState, useMemo } from "react";

const webRuntime = createWebRuntime();

type PatientWithDetail = Patient & Partial<Omit<PatientDetail, keyof Patient>>;

// Mock data enhancer - adds UI-specific fields
function enhancePatientData(patients: Patient[]): PatientWithDetail[] {
  const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
  const allergies = ["None", "Penicillin", "Shellfish", "Peanuts", "Latex"];
  
  return patients.map((patient, index) => ({
    ...patient,
    blood_group: bloodGroups[index % bloodGroups.length],
    allergies: index % 5 === 0 ? allergies[index % allergies.length] : "None",
    address: null,
    emergency_contact: null,
    emergency_contact_name: index % 3 === 0 ? "Emergency Contact" : null,
    emergency_contact_phone: index % 3 === 0 ? "+91 98765 43210" : null,
  }));
}

export const Route = createLazyFileRoute("/_authenticated/_provider/provider_/patients")({
  component: ProviderPatientsPage,
});

function ProviderPatientsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<PatientWithDetail | null>(null);
  const [viewOpen, setViewOpen] = useState(false);

  const { data } = useSuspenseQuery(
    patientsListQueryOptions(webRuntime, {
      sortBy: "name",
      sortDirection: "asc",
      limit: 100,
      offset: 0,
    })
  );

  // Enhance patient data with UI fields
  const enhancedPatients = useMemo(() => enhancePatientData(data.patients), [data.patients]);

  // Filter by search query
  const filteredPatients = useMemo(() => {
    if (!searchQuery.trim()) return enhancedPatients;
    const query = searchQuery.toLowerCase();
    return enhancedPatients.filter(
      (p) =>
        p.first_name.toLowerCase().includes(query) ||
        p.last_name.toLowerCase().includes(query) ||
        p.email?.toLowerCase().includes(query) ||
        p.phone?.toLowerCase().includes(query) ||
        p.abha_id?.toLowerCase().includes(query)
    );
  }, [enhancedPatients, searchQuery]);

  const handleViewPatient = (patient: PatientWithDetail) => {
    setSelectedPatient(patient);
    setViewOpen(true);
  };

  const handleEmailPatient = (patient: PatientWithDetail) => {
    if (patient.email) {
      window.location.href = `mailto:${patient.email}`;
    }
  };

  const handleViewClose = (open: boolean) => {
    setViewOpen(open);
    if (!open) {
      setSelectedPatient(null);
    }
  };

  return (
    <div className="flex flex-col gap-6 mt-6">
      {/* Header with Search */}
      <div className="flex flex-col gap-3 rounded-2xl border bg-card/90 p-4 shadow-sm md:flex-row md:items-end md:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Patients
          </p>
          <h2 className="text-2xl font-semibold tracking-tight">Patient directory</h2>
          <p className="text-sm text-muted-foreground">
            {filteredPatients.length} of {data.pageInfo.total} patients (read-only)
          </p>
        </div>
        <div className="flex flex-col gap-3 md:min-w-[20rem] md:flex-row md:items-center">
          <div className="relative md:flex-1">
            <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              aria-label="Search patients"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search name, email, phone, ABHA"
              className="pl-9"
            />
          </div>
          <div className="inline-flex h-10 items-center rounded-md border border-dashed border-input px-4 text-sm text-muted-foreground">
            Provider View
          </div>
        </div>
      </div>

      {/* Patient Table */}
      <PatientsTable 
        patients={filteredPatients}
        onView={handleViewPatient}
      />

      {/* View Sheet - Read Only */}
      <PatientViewSheet
        patient={selectedPatient}
        open={viewOpen}
        onOpenChange={handleViewClose}
        onEdit={() => {}} // No-op for provider
        onEmail={handleEmailPatient}
      />
    </div>
  );
}
