import {
  createLazyFileRoute,
  useSearch,
  useNavigate as useRouterNavigate,
} from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import {
  type Patient,
  type CreatePatientInput,
  type UpdatePatientInput,
} from "@khanect/data-layer";
import {
  PatientViewSheet,
  PatientEditSheet,
  PatientStatusTabs,
  PatientToolbar,
  PatientDataTable,
  PatientGrid,
  type PatientStatus,
  type PatientWithUI,
} from "../components/patient";
import type { ViewMode } from "../components/staff/ViewToggle";
import { useState, useMemo } from "react";
import { adminPatientsListQuery } from "../lib/admin-table-queries";
import {
  createPatientServerFn,
  updatePatientServerFn,
  deletePatientServerFn,
} from "../lib/server-fns/patients";

const STATUSES: PatientStatus[] = ["active", "admitted", "discharged", "critical"];

// Mock data enhancer - adds UI-specific fields that might not be in the base Patient type
function enhancePatientData(patients: Patient[]): PatientWithUI[] {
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
    status: STATUSES[index % STATUSES.length],
  }));
}

interface PatientsSearchParams {
  status?: PatientStatus;
  view?: ViewMode;
}

export const Route = createLazyFileRoute("/_authenticated/_admin/patients")({
  component: PatientsPage,
});

function PatientsPage() {
  const search = useSearch({ from: "/_authenticated/_admin/patients" }) as PatientsSearchParams;
  const navigate = Route.useNavigate();
  const routerNavigate = useRouterNavigate();
  const queryClient = useQueryClient();

  const activeStatus: PatientStatus = search.status || "all";
  const viewMode: ViewMode = search.view || "table";
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<PatientWithUI | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const { data } = useSuspenseQuery(adminPatientsListQuery());

  // Enhance patient data with UI fields
  const enhancedPatients = useMemo(
    () => enhancePatientData(data?.patients ?? []),
    [data?.patients],
  );

  // Filter by status tab
  const filteredByStatus = useMemo(() => {
    if (activeStatus === "all") return enhancedPatients;
    return enhancedPatients.filter((p) => p.status === activeStatus);
  }, [enhancedPatients, activeStatus]);

  // Filter by search query
  const filteredPatients = useMemo(() => {
    if (!searchQuery.trim()) return filteredByStatus;
    const query = searchQuery.toLowerCase();
    return filteredByStatus.filter(
      (p) =>
        p.first_name.toLowerCase().includes(query) ||
        p.last_name.toLowerCase().includes(query) ||
        p.email?.toLowerCase().includes(query) ||
        p.phone?.toLowerCase().includes(query) ||
        p.abha_id?.toLowerCase().includes(query),
    );
  }, [filteredByStatus, searchQuery]);

  // Calculate counts for tabs
  const counts = useMemo(
    () => ({
      all: enhancedPatients.length,
      active: enhancedPatients.filter((p) => p.status === "active").length,
      admitted: enhancedPatients.filter((p) => p.status === "admitted").length,
      discharged: enhancedPatients.filter((p) => p.status === "discharged").length,
      critical: enhancedPatients.filter((p) => p.status === "critical").length,
    }),
    [enhancedPatients],
  );

  const handleStatusChange = (status: PatientStatus) => {
    navigate({
      search: {
        ...search,
        status: status === "all" ? undefined : status,
      },
      replace: true,
    });
    setSelectedIds([]);
  };

  const handleViewChange = (view: ViewMode) => {
    navigate({
      search: {
        ...search,
        view: view === "table" ? undefined : view,
      },
      replace: true,
    });
  };

  const handleAdd = () => {
    setAddOpen(true);
  };

  const handleFilter = () => {
    // TODO: implement patient filtering
  };

  const handleViewPatient = (patient: PatientWithUI) => {
    setSelectedPatient(patient);
    setViewOpen(true);
    setEditOpen(false);
  };

  const handleEditPatient = () => {
    setEditOpen(true);
  };

  const handleSavePatient = async (patientData: CreatePatientInput | UpdatePatientInput) => {
    if ("id" in patientData) {
      await updatePatientServerFn({ data: patientData });
    } else {
      await createPatientServerFn({ data: patientData });
    }
    await queryClient.invalidateQueries({ queryKey: adminPatientsListQuery().queryKey });
    setEditOpen(false);
    setAddOpen(false);
  };

  const handleDeletePatient = async (patient: {
    id: string;
    first_name: string;
    last_name: string;
  }) => {
    await deletePatientServerFn({ data: { id: patient.id } });
    await queryClient.invalidateQueries({ queryKey: adminPatientsListQuery().queryKey });
  };

  const handleEmailPatient = (patient: { email?: string | null }) => {
    if (patient.email) {
      window.location.href = `mailto:${patient.email}`;
    }
  };

  const handleViewClose = (open: boolean) => {
    setViewOpen(open);
    if (!open) {
      setEditOpen(false);
      setSelectedPatient(null);
    }
  };

  const handleAddClose = (open: boolean) => {
    setAddOpen(open);
  };

  return (
    <div className="flex flex-col gap-6" data-testid="patients-list">
      {/* Tabs and Toolbar on same row with top spacing */}
      <div className="flex items-center justify-between mt-6">
        <PatientStatusTabs value={activeStatus} onChange={handleStatusChange} counts={counts} />
        <PatientToolbar
          viewMode={viewMode}
          onViewChange={handleViewChange}
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          onFilter={handleFilter}
          onAdd={handleAdd}
        />
      </div>

      {/* Content */}
      {viewMode === "table" ? (
        <PatientDataTable
          patients={filteredPatients}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          onView={handleViewPatient}
          onEdit={handleEditPatient}
          onDelete={handleDeletePatient}
          onEmail={handleEmailPatient}
          onNavigate={(patientId) => {
            routerNavigate({ to: `/patients/${patientId}` });
          }}
        />
      ) : (
        <PatientGrid
          patients={filteredPatients}
          onView={handleViewPatient}
          onEdit={handleEditPatient}
          onDelete={handleDeletePatient}
          onEmail={handleEmailPatient}
          onNavigate={(patientId) => {
            routerNavigate({ to: `/patients/${patientId}` });
          }}
        />
      )}

      {/* View Sheet - Left Panel */}
      <PatientViewSheet
        patient={selectedPatient}
        open={viewOpen}
        onOpenChange={handleViewClose}
        onEdit={handleEditPatient}
        onDelete={handleDeletePatient}
        onEmail={handleEmailPatient}
        editOpen={editOpen}
      />

      {/* Edit Sheet - Right Panel (beside View) */}
      <PatientEditSheet
        patient={selectedPatient}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSave={handleSavePatient}
        viewSheetOpen={viewOpen}
      />

      {/* Add Sheet - Single Panel (for adding new patient) */}
      <PatientEditSheet
        open={addOpen}
        onOpenChange={handleAddClose}
        onSave={handleSavePatient}
        mode="add"
      />
    </div>
  );
}
