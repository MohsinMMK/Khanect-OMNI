/**
 * Consent Manager — admin view of patient consents.
 */

import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardPanel, CardHeader, CardTitle } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@khanect/ui";
import { Select, SelectPopup, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@khanect/ui";
import { cn } from "@khanect/ui";
import { HandshakeIcon, Loader2Icon, SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";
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

function StatusBadge({ status }: { status: ConsentRecord["status"] }) {
  return (
    <Badge
      className={cn(
        "text-xs capitalize",
        status === "active" && "bg-primary/10 text-primary",
        status === "expired" && "bg-muted text-muted-foreground",
        status === "withdrawn" && "bg-destructive/10 text-destructive",
      )}
    >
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
      <div className="flex items-center justify-center py-10">
        <Loader2Icon className="size-6 animate-spin text-primary" />
        <span className="ml-2 text-sm text-muted-foreground">Loading consents…</span>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardPanel className="py-10 text-center text-sm text-destructive">
          Failed to load consents: {error.message}
        </CardPanel>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HandshakeIcon className="size-4 text-primary" />
            <CardTitle className="text-sm font-semibold">Patient Consents</CardTitle>
          </div>
          <span className="text-xs text-muted-foreground">
            {filtered.length} of {consents.length} records
          </span>
        </div>
      </CardHeader>
      <CardPanel>
        <div className="flex flex-col gap-4">
          {/* Filters */}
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
                <SelectTrigger className="h-9 w-36 text-xs">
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
                <SelectTrigger className="h-9 w-44 text-xs">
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
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 gap-1 px-2 text-xs"
                  onClick={clearFilters}
                >
                  <XIcon data-icon="inline-start" />
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* Table */}
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-dashed py-10">
              <SearchIcon className="size-6 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No consents match your filters.</p>
              {hasFilters && (
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={clearFilters}>
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-3xl border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Patient</TableHead>
                    <TableHead className="text-xs">Consent Type</TableHead>
                    <TableHead className="text-xs">Status</TableHead>
                    <TableHead className="text-xs">Date Given</TableHead>
                    <TableHead className="text-xs">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="text-sm font-medium">{c.patientName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {c.consentType}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={c.status} />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(c.dateGiven).toLocaleDateString("en-IN")}
                      </TableCell>
                      <TableCell>
                        {c.status === "active" && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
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
            </div>
          )}
        </div>
      </CardPanel>
    </Card>
  );
}
