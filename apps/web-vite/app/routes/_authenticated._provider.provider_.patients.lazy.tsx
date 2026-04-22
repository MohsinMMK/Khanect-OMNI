import { createLazyFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { patientsListQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { PatientsTable } from "../components/tables/patients-table";
import { Input } from "@khanect/ui";
import { MagnifyingGlass } from "@/components/icons/phosphor";
import { useState, useMemo } from "react";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_provider/provider_/patients")({
  component: ProviderPatientsPage,
});

function ProviderPatientsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const { data } = useSuspenseQuery(
    patientsListQueryOptions(webRuntime, {
      sortBy: "name",
      sortDirection: "asc",
      limit: 100,
      offset: 0,
    }),
  );

  // Filter by search query
  const filteredPatients = useMemo(() => {
    if (!searchQuery.trim()) return data.patients;
    const query = searchQuery.toLowerCase();
    return data.patients.filter(
      (p) =>
        p.first_name.toLowerCase().includes(query) ||
        p.last_name.toLowerCase().includes(query) ||
        p.email?.toLowerCase().includes(query) ||
        p.phone?.toLowerCase().includes(query) ||
        p.abha_id?.toLowerCase().includes(query),
    );
  }, [data.patients, searchQuery]);

  const handleNavigatePatient = (patientId: string) => {
    navigate({
      to: "/provider/patients/$id" as any,
      params: { id: patientId } as any,
      search: {} as any,
    });
  };

  return (
    <div className="flex flex-col gap-6 mt-6" data-testid="patients-list">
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
              data-testid="patient-search"
            />
          </div>
          <div className="inline-flex h-10 items-center rounded-md border border-dashed border-input px-4 text-sm text-muted-foreground">
            Provider View
          </div>
        </div>
      </div>

      {/* Patient Table */}
      <PatientsTable patients={filteredPatients} onNavigate={handleNavigatePatient} />
    </div>
  );
}
