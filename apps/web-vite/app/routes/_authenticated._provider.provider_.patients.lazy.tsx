import { createLazyFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { patientsListQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { PatientsTable } from "../components/tables/patients-table";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@khanect/ui";
import { SearchIcon } from "lucide-react";
import { useState, useMemo } from "react";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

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
      to: "/provider/patients/$id",
      params: { id: patientId },
    });
  };

  return (
    <PageSurface data-testid="patients-list">
      <PageHeader
        title="Patient directory"
        description={`${filteredPatients.length} of ${data.pageInfo.total} patients (read-only)`}
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-3 md:min-w-[20rem] md:flex-row md:items-center">
          <InputGroup className="md:flex-1">
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              aria-label="Search patients"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search name, email, phone, ABHA"
              data-testid="patient-search"
            />
          </InputGroup>
          <div className="inline-flex h-10 items-center rounded-3xl border border-dashed border-input px-4 text-sm text-muted-foreground">
            Provider View
          </div>
        </div>
      </div>

      {/* Patient Table */}
      <PatientsTable patients={filteredPatients} onNavigate={handleNavigatePatient} />
    </PageSurface>
  );
}
