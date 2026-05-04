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
  PatientFilterSheet,
  type PatientStatus,
  type PatientWithUI,
  type PatientFilters,
} from "../components/patient";
import type { ViewMode } from "../components/staff/ViewToggle";
import { Badge, Button } from "@khanect/ui";
import { X, Download, Users } from "@/components/icons/phosphor";
import { exportToCsv } from "../lib/csv-export";
import { toast } from "sonner";
import { useState, useMemo, useCallback } from "react";
import { adminPatientsListQuery } from "../lib/admin-table-queries";
import {
  createPatientServerFn,
  updatePatientServerFn,
  deletePatientServerFn,
} from "../lib/server-fns/patients";
import { countActiveFilters } from "../components/patient/PatientFilterSheet";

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
  filters?: string;
}

function parseUrlFilters(raw: string | undefined): PatientFilters {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") return parsed as PatientFilters;
  } catch {}
  return {};
}

// Compute age from date_of_birth
function getAge(dob?: string | null) {
  if (!dob) return null;
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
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
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<PatientFilters>(() => parseUrlFilters(search.filters));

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

  // Apply advanced filters
  const filteredByAdvanced = useMemo(() => {
    return filteredByStatus.filter((p) => {
      if (filters.gender && p.gender !== filters.gender) return false;
      if (filters.bloodGroup && p.blood_group !== filters.bloodGroup) return false;
      const age = getAge(p.date_of_birth);
      if (filters.minAge !== undefined && (age === null || age < filters.minAge)) return false;
      if (filters.maxAge !== undefined && (age === null || age > filters.maxAge)) return false;
      if (filters.hasAllergies && (!p.allergies || p.allergies === "None")) return false;
      if (filters.hasEmail && !p.email) return false;
      if (filters.hasPhone && !p.phone) return false;
      if (filters.missingEmail && p.email) return false;
      if (filters.missingPhone && p.phone) return false;
      if (filters.hasAbha && !p.abha_id) return false;
      if (filters.createdAfter) {
        const created = new Date(p.created_at);
        const after = new Date(filters.createdAfter);
        if (created < after) return false;
      }
      if (filters.createdBefore) {
        const created = new Date(p.created_at);
        const before = new Date(filters.createdBefore);
        before.setHours(23, 59, 59, 999);
        if (created > before) return false;
      }
      return true;
    });
  }, [filteredByStatus, filters]);

  // Filter by search query
  const filteredBySearch = useMemo(() => {
    if (!searchQuery.trim()) return filteredByAdvanced;
    const query = searchQuery.toLowerCase();
    return filteredByAdvanced.filter(
      (p) =>
        p.first_name.toLowerCase().includes(query) ||
        p.last_name.toLowerCase().includes(query) ||
        p.email?.toLowerCase().includes(query) ||
        p.phone?.toLowerCase().includes(query) ||
        p.abha_id?.toLowerCase().includes(query),
    );
  }, [filteredByAdvanced, searchQuery]);

  // Apply sorting
  const filteredPatients = useMemo(() => {
    const sorted = [...filteredBySearch];
    const sortBy = filters.sortBy ?? "name";
    const sortDirection = filters.sortDirection ?? "asc";
    const direction = sortDirection === "desc" ? -1 : 1;

    sorted.sort((a, b) => {
      if (sortBy === "name") {
        return `${a.first_name} ${a.last_name}`.localeCompare(`${b.first_name} ${b.last_name}`) * direction;
      }
      if (sortBy === "createdAt") {
        return (new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) * direction;
      }
      if (sortBy === "email") {
        return (a.email ?? "").localeCompare(b.email ?? "") * direction;
      }
      return 0;
    });
    return sorted;
  }, [filteredBySearch, filters.sortBy, filters.sortDirection]);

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
    setFilterOpen(true);
  };

  const activeFilterCount = countActiveFilters(filters);

  const handleFiltersChange = useCallback(
    (next: PatientFilters) => {
      setFilters(next);
      navigate({
        search: {
          ...search,
          filters: Object.keys(next).length > 0 ? JSON.stringify(next) : undefined,
        },
        replace: true,
      });
    },
    [navigate, search],
  );

  const removeFilter = useCallback(
    (key: keyof PatientFilters) => {
      const next = { ...filters };
      delete next[key];
      handleFiltersChange(next);
    },
    [filters, handleFiltersChange],
  );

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

  const activeFilterLabels: { key: keyof PatientFilters; label: string }[] = [
    filters.gender ? { key: "gender", label: `Gender: ${filters.gender}` } : null,
    filters.bloodGroup ? { key: "bloodGroup", label: `Blood: ${filters.bloodGroup}` } : null,
    filters.minAge !== undefined ? { key: "minAge", label: `Age ≥ ${filters.minAge}` } : null,
    filters.maxAge !== undefined ? { key: "maxAge", label: `Age ≤ ${filters.maxAge}` } : null,
    filters.hasAllergies ? { key: "hasAllergies", label: "Has allergies" } : null,
    filters.hasEmail ? { key: "hasEmail", label: "Has email" } : null,
    filters.hasPhone ? { key: "hasPhone", label: "Has phone" } : null,
    filters.missingEmail ? { key: "missingEmail", label: "Missing email" } : null,
    filters.missingPhone ? { key: "missingPhone", label: "Missing phone" } : null,
    filters.hasAbha ? { key: "hasAbha", label: "Has ABHA" } : null,
    filters.createdAfter ? { key: "createdAfter", label: `From ${filters.createdAfter}` } : null,
    filters.createdBefore ? { key: "createdBefore", label: `Until ${filters.createdBefore}` } : null,
  ].filter(Boolean) as { key: keyof PatientFilters; label: string }[];

  return (
    <div className="flex flex-col gap-6" data-testid="patients-list">
      {/* Tabs and Toolbar on same row with top spacing */}
      <div className="flex items-center justify-between mt-6">
        <PatientStatusTabs value={activeStatus} onChange={handleStatusChange} counts={counts} />
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              exportToCsv(
                `patients-${new Date().toISOString().split("T")[0]}.csv`,
                filteredPatients.map((p) => ({
                  id: p.id,
                  name: `${p.first_name} ${p.last_name}`,
                  phone: p.phone ?? "",
                  email: p.email ?? "",
                  gender: p.gender ?? "",
                  blood_group: p.blood_group ?? "",
                  status: p.status ?? "",
                  created_at: p.created_at,
                })),
                [
                  { key: "id", label: "ID" },
                  { key: "name", label: "Name" },
                  { key: "phone", label: "Phone" },
                  { key: "email", label: "Email" },
                  { key: "gender", label: "Gender" },
                  { key: "blood_group", label: "Blood Group" },
                  { key: "status", label: "Status" },
                  { key: "created_at", label: "Registered" },
                ],
              );
              toast.success(`Exported ${filteredPatients.length} patients`);
            }}
            data-testid="export-patients-csv"
          >
            <Download className="size-3.5" />
            Export
          </Button>
          <PatientToolbar
            viewMode={viewMode}
            onViewChange={handleViewChange}
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            onFilter={handleFilter}
            onAdd={handleAdd}
            activeFilterCount={activeFilterCount}
          />
        </div>
      </div>

      {/* Bulk selection toolbar */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between rounded-lg border bg-card p-3 shadow-sm" data-testid="patient-bulk-toolbar">
          <div className="flex items-center gap-2 text-sm">
            <Users className="size-4 text-muted-foreground" />
            <span className="font-medium">{selectedIds.length} selected</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setSelectedIds([])}>
              <X className="size-3.5" />
              Clear
            </Button>
            <Button variant="outline" size="sm" onClick={() => {
              const selectedPatients = filteredPatients.filter((p) => selectedIds.includes(p.id));
              exportToCsv(
                `patients-${new Date().toISOString().split("T")[0]}.csv`,
                selectedPatients.map((p) => ({
                  id: p.id,
                  name: `${p.first_name} ${p.last_name}`,
                  phone: p.phone ?? "",
                  email: p.email ?? "",
                  gender: p.gender ?? "",
                  blood_group: p.blood_group ?? "",
                  status: p.status ?? "",
                  created_at: p.created_at,
                })),
                [
                  { key: "id", label: "ID" },
                  { key: "name", label: "Name" },
                  { key: "phone", label: "Phone" },
                  { key: "email", label: "Email" },
                  { key: "gender", label: "Gender" },
                  { key: "blood_group", label: "Blood Group" },
                  { key: "status", label: "Status" },
                  { key: "created_at", label: "Registered" },
                ],
              );
              toast.success(`Exported ${selectedPatients.length} patients`);
            }}>
              <Download className="size-3.5" />
              Export
            </Button>
          </div>
        </div>
      )}

      {/* Active filter chips + quick clear */}
      <div className="flex flex-wrap items-center gap-2">
        {activeFilterLabels.length > 0 && (
          <>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground h-7 px-2"
              onClick={() => handleFiltersChange({})}
              data-testid="clear-all-filters"
            >
              <X className="size-3" />
              Clear all
            </Button>
            {activeFilterLabels.map(({ key, label }) => (
              <Badge
                key={key}
                variant="secondary"
                className="gap-1 pr-1.5 cursor-pointer hover:bg-muted"
                onClick={() => removeFilter(key)}
                data-testid={`chip-${key}`}
              >
                {label}
                <span className="inline-flex items-center justify-center rounded-full bg-secondary-foreground/10 size-4">
                  <X className="size-3" />
                </span>
              </Badge>
            ))}
          </>
        )}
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

      {/* Filter Sheet */}
      <PatientFilterSheet
        open={filterOpen}
        onOpenChange={setFilterOpen}
        filters={filters}
        onFiltersChange={handleFiltersChange}
      />
    </div>
  );
}
