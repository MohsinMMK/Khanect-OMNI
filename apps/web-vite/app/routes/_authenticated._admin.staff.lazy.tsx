import { createLazyFileRoute, useSearch } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import {
  StaffPersonaTabs,
  StaffToolbar,
  StaffDataTable,
  StaffGrid,
  StaffViewSheet,
  StaffEditSheet,
  StaffFilterSheet,
  type StaffPersona,
  type ViewMode,
  type StaffFilters,
} from "../components/staff";
import type { StaffMember } from "@khanect/data-layer";
import { useState, useMemo } from "react";
import { Button, toastManager } from "@khanect/ui";
import { DownloadIcon, UsersIcon, XIcon } from "lucide-react";
import { exportToCsv } from "../lib/csv-export";
import { adminStaffListQuery } from "../lib/admin-table-queries";
import { DataCard, PageHeader, PageSection, PageSurface } from "../components/shell/PageSurface";
import {
  createStaffServerFn,
  updateStaffServerFn,
  deleteStaffServerFn,
} from "../lib/server-fns/staff";

// Extended staff type with UI-specific fields
interface StaffMemberWithUI extends StaffMember {
  job_title?: string;
  phone?: string;
  status?: "active" | "onboarding" | "terminated";
  nationality?: string;
  location?: string;
}

// Mock data enhancer - adds UI-specific fields
function enhanceStaffData(staff: StaffMember[]): StaffMemberWithUI[] {
  const nationalities = ["Japanese", "American", "Brazilian", "Korean", "Indonesian"];
  const locations = ["Madrid, Spain", "Sydney, Australia", "Jakarta, Indonesia"];
  const jobTitles: Record<string, string> = {
    admin: "Admin Manager",
    provider: "Medical Doctor",
    fulfillment: "Pharmacy Staff",
    facilities: "Facilities Manager",
    super_admin: "Super Administrator",
  };

  return staff.map((member, index) => ({
    ...member,
    job_title: jobTitles[member.role.toLowerCase()] || member.role,
    phone: `+${Math.floor(Math.random() * 90 + 10)} ${Math.floor(Math.random() * 900 + 100)} ${Math.floor(Math.random() * 900 + 100)} ${Math.floor(Math.random() * 900 + 100)}`,
    status: Math.random() > 0.3 ? "active" : Math.random() > 0.5 ? "onboarding" : "terminated",
    nationality: nationalities[index % nationalities.length],
    location: locations[index % locations.length],
  }));
}

// Search params type
interface StaffSearchParams {
  persona?: StaffPersona;
  view?: ViewMode;
}

export const Route = createLazyFileRoute("/_authenticated/_admin/staff")({
  component: StaffPage,
});

function StaffPage() {
  const search = useSearch({ from: "/_authenticated/_admin/staff" }) as StaffSearchParams;
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();

  const activePersona = search.persona || "all";
  const viewMode = search.view || "table";
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedStaff, setSelectedStaff] = useState<StaffMemberWithUI | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<StaffFilters>({});

  const { data } = useSuspenseQuery(adminStaffListQuery());

  // Enhance staff data with UI fields
  const enhancedStaff = useMemo(() => enhanceStaffData(data?.staff ?? []), [data?.staff]);

  // Filter by persona/role tab
  const filteredByPersona = useMemo(() => {
    if (activePersona === "all") return enhancedStaff;
    return enhancedStaff.filter((s) => s.role.toLowerCase() === activePersona);
  }, [enhancedStaff, activePersona]);

  // Apply advanced filters
  const filteredByAdvanced = useMemo(() => {
    return filteredByPersona.filter((s) => {
      if (filters.status && s.status !== filters.status) return false;
      if (filters.hasPhone && !s.phone) return false;
      if (
        filters.nationality &&
        !s.nationality?.toLowerCase().includes(filters.nationality.toLowerCase())
      )
        return false;
      if (filters.location && !s.location?.toLowerCase().includes(filters.location.toLowerCase()))
        return false;
      return true;
    });
  }, [filteredByPersona, filters]);

  // Filter by search query
  const filteredStaff = useMemo(() => {
    if (!searchQuery.trim()) return filteredByAdvanced;
    const query = searchQuery.toLowerCase();
    return filteredByAdvanced.filter(
      (s) =>
        s.first_name.toLowerCase().includes(query) ||
        s.last_name.toLowerCase().includes(query) ||
        s.email.toLowerCase().includes(query) ||
        s.role.toLowerCase().includes(query),
    );
  }, [filteredByAdvanced, searchQuery]);

  // Calculate counts for tabs
  const counts = useMemo(
    () => ({
      all: enhancedStaff.length,
      admin: enhancedStaff.filter((s) => s.role.toLowerCase() === "admin").length,
      provider: enhancedStaff.filter((s) => s.role.toLowerCase() === "provider").length,
      fulfillment: enhancedStaff.filter((s) => s.role.toLowerCase() === "fulfillment").length,
      facilities: enhancedStaff.filter((s) => s.role.toLowerCase() === "facilities").length,
    }),
    [enhancedStaff],
  );

  const handlePersonaChange = (persona: StaffPersona) => {
    navigate({
      search: {
        ...search,
        persona: persona === "all" ? undefined : persona,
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

  const activeFilterCount = Object.entries(filters).filter(
    ([, v]) => v !== undefined && v !== "",
  ).length;

  const handleViewStaff = (staff: StaffMemberWithUI) => {
    setSelectedStaff(staff);
    setViewOpen(true);
    setEditOpen(false);
  };

  const handleEditStaff = () => {
    setEditOpen(true);
  };

  const handleSaveStaff = async (staff: StaffMemberWithUI) => {
    const isAdd = !staff.id;
    if (isAdd) {
      await createStaffServerFn({
        data: {
          first_name: staff.first_name,
          last_name: staff.last_name,
          email: staff.email,
          role: staff.role,
        },
      });
    } else {
      await updateStaffServerFn({
        data: {
          id: staff.id,
          first_name: staff.first_name,
          last_name: staff.last_name,
          email: staff.email,
          role: staff.role,
        },
      });
    }
    await queryClient.invalidateQueries({ queryKey: adminStaffListQuery().queryKey });
    setEditOpen(false);
    setAddOpen(false);
  };

  const handleDeleteStaff = async (staff: StaffMemberWithUI) => {
    await deleteStaffServerFn({ data: { id: staff.id } });
    await queryClient.invalidateQueries({ queryKey: adminStaffListQuery().queryKey });
  };

  const handleEmailStaff = (staff: StaffMemberWithUI) => {
    window.location.href = `mailto:${staff.email}`;
  };

  const handleViewClose = (open: boolean) => {
    setViewOpen(open);
    if (!open) {
      // When view closes, also close edit
      setEditOpen(false);
      setSelectedStaff(null);
    }
  };

  const handleAddClose = (open: boolean) => {
    setAddOpen(open);
  };

  return (
    <PageSurface>
      {/* Page Header */}
      <PageHeader title={"Staff"} description={"Manage staff members, roles, and assignments"} />

      {/* Tabs and Toolbar on same row */}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <StaffPersonaTabs value={activePersona} onChange={handlePersonaChange} counts={counts} />
        <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              exportToCsv(
                `staff-${new Date().toISOString().split("T")[0]}.csv`,
                filteredStaff.map((s) => ({
                  id: s.id,
                  name: `${s.first_name} ${s.last_name}`,
                  email: s.email,
                  role: s.role,
                  job_title: s.job_title ?? "",
                  phone: s.phone ?? "",
                  status: s.status ?? "",
                  nationality: s.nationality ?? "",
                  location: s.location ?? "",
                })),
                [
                  { key: "id", label: "ID" },
                  { key: "name", label: "Name" },
                  { key: "email", label: "Email" },
                  { key: "role", label: "Role" },
                  { key: "job_title", label: "Job Title" },
                  { key: "phone", label: "Phone" },
                  { key: "status", label: "Status" },
                  { key: "nationality", label: "Nationality" },
                  { key: "location", label: "Location" },
                ],
              );
              toastManager.add({
                type: "success",
                title: `Exported ${filteredStaff.length} staff`,
              });
            }}
            data-testid="export-staff-csv"
          >
            <DownloadIcon data-icon="inline-end" />
            Export
          </Button>
          <StaffToolbar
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
        <div
          className="flex items-center justify-between rounded-2xl border bg-card p-3"
          data-testid="staff-bulk-toolbar"
        >
          <div className="flex items-center gap-2 text-sm">
            <UsersIcon className="size-4 text-muted-foreground" />
            <span className="font-medium">{selectedIds.length} selected</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setSelectedIds([])}>
              <XIcon data-icon="inline-end" />
              Clear
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const selectedStaffMembers = filteredStaff.filter((s) =>
                  selectedIds.includes(s.id),
                );
                exportToCsv(
                  `staff-selected-${new Date().toISOString().split("T")[0]}.csv`,
                  selectedStaffMembers.map((s) => ({
                    id: s.id,
                    name: `${s.first_name} ${s.last_name}`,
                    email: s.email,
                    role: s.role,
                    job_title: s.job_title ?? "",
                    phone: s.phone ?? "",
                    status: s.status ?? "",
                    nationality: s.nationality ?? "",
                    location: s.location ?? "",
                  })),
                  [
                    { key: "id", label: "ID" },
                    { key: "name", label: "Name" },
                    { key: "email", label: "Email" },
                    { key: "role", label: "Role" },
                    { key: "job_title", label: "Job Title" },
                    { key: "phone", label: "Phone" },
                    { key: "status", label: "Status" },
                    { key: "nationality", label: "Nationality" },
                    { key: "location", label: "Location" },
                  ],
                );
                toastManager.add({
                  type: "success",
                  title: `Exported ${selectedStaffMembers.length} staff`,
                });
              }}
            >
              <DownloadIcon data-icon="inline-end" />
              Export
            </Button>
          </div>
        </div>
      )}

      <PageSection>
      {viewMode === "table" ? (
        <DataCard
          title="Staff directory"
          description={`${filteredStaff.length} member${filteredStaff.length === 1 ? "" : "s"}`}
          contentClassName="px-0"
        >
        <StaffDataTable
          staff={filteredStaff}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          onView={handleViewStaff}
          onEdit={handleEditStaff}
          onDelete={handleDeleteStaff}
          onEmail={handleEmailStaff}
        />
        </DataCard>
      ) : (
        <DataCard
          title="Staff directory"
          description={`${filteredStaff.length} member${filteredStaff.length === 1 ? "" : "s"}`}
        >
        <StaffGrid
          staff={filteredStaff}
          onView={handleViewStaff}
          onEdit={handleEditStaff}
          onDelete={handleDeleteStaff}
          onEmail={handleEmailStaff}
        />
        </DataCard>
      )}
      </PageSection>

      {/* View Sheet - Left Panel */}
      <StaffViewSheet
        staff={selectedStaff}
        open={viewOpen}
        onOpenChange={handleViewClose}
        onEdit={handleEditStaff}
        onDelete={handleDeleteStaff}
        onEmail={handleEmailStaff}
        editOpen={editOpen}
      />

      {/* Edit Sheet - Right Panel (beside View) */}
      <StaffEditSheet
        staff={selectedStaff}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSave={handleSaveStaff}
        viewSheetOpen={viewOpen}
      />

      {/* Add Sheet - Single Panel (for adding new staff) */}
      <StaffEditSheet
        open={addOpen}
        onOpenChange={handleAddClose}
        onSave={handleSaveStaff}
        mode="add"
      />

      {/* Filter Sheet */}
      <StaffFilterSheet
        open={filterOpen}
        onOpenChange={setFilterOpen}
        filters={filters}
        onFiltersChange={setFilters}
      />
    </PageSurface>
  );
}
