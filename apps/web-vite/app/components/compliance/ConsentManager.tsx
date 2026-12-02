/**
 * Consent Manager — admin view of patient consents.
 */

import { useMemo, useState, type ComponentProps } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  Spinner,
} from "@khanect/ui";
import { DataCard } from "@/components/shell/page-kit";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@khanect/ui";
import { Select, SelectPopup, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@khanect/ui";
import { CircleAlertIcon, HandshakeIcon, SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";
import {
  allConsentsQueryOptions,
  updateConsentServerFn,
} from "@/lib/server-fns/compliance-extended";

interface ConsentRecord {
  id: string;
  patientName: string;
  consentType: string;
  status: "active" | "expired" | "withdrawn";
  dateGiven: string;
  expiryDate: string | null;
}

function mapBackendStatus(status: string): ConsentRecord["status"] {
  const s = status.toLowerCase();
  if (s === "granted" || s === "active") return "active";
  if (s === "expired") return "expired";
  if (s === "revoked" || s === "withdrawn") return "withdrawn";
  return "active";
}

const CONSENT_TYPES = [
  "All",
  "Treatment Consent",
  "Data Sharing",
  "Research Participation",
  "Telemedicine",
];

const CONSENT_TYPE_ITEMS = CONSENT_TYPES.map((type) => ({ label: type, value: type }));

const STATUS_FILTER_ITEMS = [
  { label: "All Statuses", value: "all" },
  { label: "Active", value: "active" },
  { label: "Expired", value: "expired" },
  { label: "Withdrawn", value: "withdrawn" },
];

const STATUS_BADGE_VARIANT = {
  active: "default",
  expired: "secondary",
  withdrawn: "destructive",
} as const satisfies Record<ConsentRecord["status"], ComponentProps<typeof Badge>["variant"]>;

/** Consent status as a stock coss Badge; only a withdrawal is red. */
function StatusBadge({ status }: { status: ConsentRecord["status"] }) {
  return (
    <Badge variant={STATUS_BADGE_VARIANT[status]} className="capitalize">
      {status}
    </Badge>
  );
}

export function ConsentManager() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery(allConsentsQueryOptions());

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("All");

  const updateConsent = useMutation({
    mutationFn: (vars: { id: string; status: string }) =>
      updateConsentServerFn({ data: { id: vars.id, input: { status: vars.status } } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["compliance", "consents"] });
    },
  });

  const consents: ConsentRecord[] = useMemo(() => {
    return (
      data?.consents?.map((c: any) => ({
        id: c.id,
        patientName: c.patient_id?.slice(0, 8) + "…" || "Unknown",
        consentType: c.purpose || "General",
        status: mapBackendStatus(c.status),
        dateGiven: c.granted_at,
        expiryDate: null,
      })) ?? []
    );
  }, [data]);

  const filtered = useMemo(() => {
    return consents.filter((c) => {
      const matchesSearch = c.patientName.toLowerCase().includes(search.trim().toLowerCase());
      const matchesStatus = statusFilter === "all" || c.status === statusFilter;
      const matchesType = typeFilter === "All" || c.consentType === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [consents, search, statusFilter, typeFilter]);

  const hasFilters = search.trim() !== "" || statusFilter !== "all" || typeFilter !== "All";

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setTypeFilter("All");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-10">
        <Spinner />
        <span className="text-sm text-muted-foreground">Loading consents…</span>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="error">
        <CircleAlertIcon />
        <AlertDescription>Failed to load consents. Refresh the page or try again later.</AlertDescription>
      </Alert>
    );
  }

  const filters = (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <InputGroup className="flex-1">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          placeholder="Search by patient name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </InputGroup>
      <div className="flex items-center gap-2">
        <SlidersHorizontalIcon className="size-4 text-muted-foreground" />
        <Select
          items={STATUS_FILTER_ITEMS}
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v ?? "all")}
        >
          <SelectTrigger aria-label="Status" className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectPopup>
            {STATUS_FILTER_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
        <Select
          items={CONSENT_TYPE_ITEMS}
          value={typeFilter}
          onValueChange={(v) => setTypeFilter(v ?? "All")}
        >
          <SelectTrigger aria-label="Consent type" className="w-44">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectPopup>
            {CONSENT_TYPE_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <XIcon data-icon="inline-start" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      {filters}
      <DataCard
        title={
          <span className="flex items-center gap-2">
            <HandshakeIcon className="size-4 text-muted-foreground" />
            Patient Consents
          </span>
        }
        action={
          <span className="text-xs text-muted-foreground">
            {filtered.length} of {consents.length} records
          </span>
        }
        layout={filtered.length === 0 ? "panel" : "table"}
      >
        {filtered.length === 0 ? (
          <Empty className="py-10 md:py-10">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchIcon />
              </EmptyMedia>
              <EmptyDescription>No consents match your filters.</EmptyDescription>
            </EmptyHeader>
            {hasFilters && (
              <EmptyContent>
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              </EmptyContent>
            )}
          </Empty>
        ) : (
          <Table variant="card">
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Consent Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date Given</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.patientName}</TableCell>
                  <TableCell className="text-muted-foreground">{c.consentType}</TableCell>
                  <TableCell>
                    <StatusBadge status={c.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(c.dateGiven).toLocaleDateString("en-IN")}
                  </TableCell>
                  <TableCell>
                    {c.status === "active" && (
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={() => updateConsent.mutate({ id: c.id, status: "revoked" })}
                        disabled={updateConsent.isPending}
                      >
                        Revoke
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DataCard>
    </div>
  );
}
