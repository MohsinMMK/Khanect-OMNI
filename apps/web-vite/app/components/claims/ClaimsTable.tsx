"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@khanect/ui";
import { Button, toastManager } from "@khanect/ui";
import { Skeleton } from "@khanect/ui";
import type { InsuranceClaim } from "@khanect/data-layer";
import { ClaimStatusBadge } from "./ClaimStatusBadge";
import { DownloadIcon, EyeIcon, FileTextIcon } from "lucide-react";
import { exportToCsv } from "../../lib/csv-export";

interface ClaimsTableProps {
  claims: InsuranceClaim[];
  isLoading?: boolean;
  onViewClaim?: (claim: InsuranceClaim) => void;
}

function formatCurrency(paisa: number): string {
  return `₹${(paisa / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function ClaimsTable({ claims, isLoading, onViewClaim }: ClaimsTableProps) {
  if (isLoading) {
    return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Claim #</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead className="w-[80px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-32" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-20" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-16" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-8 w-8" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  if (claims.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
        <FileTextIcon className="size-8 text-muted-foreground" />
        <p className="mt-3 text-sm font-medium text-muted-foreground">No claims found</p>
        <p className="text-xs text-muted-foreground">
          Create a new insurance claim to get started.
        </p>
      </div>
    );
  }

  const handleExport = () => {
    exportToCsv(
      `claims-${new Date().toISOString().split("T")[0]}.csv`,
      claims.map((c) => ({
        id: c.id,
        claim_number: c.claim_number,
        patient_id: c.patient_id,
        policy_id: c.insurance_policy_id,
        claim_amount: formatCurrency(c.claim_amount),
        approved_amount: c.approved_amount > 0 ? formatCurrency(c.approved_amount) : "",
        status: c.status,
        submission_date: formatDate(c.submission_date),
      })),
      [
        { key: "id", label: "ID" },
        { key: "claim_number", label: "Claim #" },
        { key: "patient_id", label: "Patient ID" },
        { key: "policy_id", label: "Policy ID" },
        { key: "claim_amount", label: "Claim Amount" },
        { key: "approved_amount", label: "Approved" },
        { key: "status", label: "Status" },
        { key: "submission_date", label: "Submitted" },
      ],
    );
    toastManager.add({ type: "success", title: `Exported ${claims.length} claims` });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end">
        <Button variant="outline" size="sm" className="gap-1.5" onClick={handleExport}>
          <DownloadIcon data-icon="inline-start" />
          Export
        </Button>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Claim #</TableHead>
              <TableHead>Patient ID</TableHead>
              <TableHead>Policy ID</TableHead>
              <TableHead className="text-right">Claim Amount</TableHead>
              <TableHead className="text-right">Approved</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead className="w-[80px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {claims.map((claim) => (
              <TableRow key={claim.id}>
                <TableCell className="font-medium">{claim.claim_number}</TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {claim.patient_id.slice(0, 8)}...
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {claim.insurance_policy_id}
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatCurrency(claim.claim_amount)}
                </TableCell>
                <TableCell className="text-right text-muted-foreground">
                  {claim.approved_amount > 0 ? formatCurrency(claim.approved_amount) : "—"}
                </TableCell>
                <TableCell>
                  <ClaimStatusBadge status={claim.status} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(claim.submission_date)}
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label="View claim"
                    onClick={() => onViewClaim?.(claim)}
                  >
                    <EyeIcon data-icon="inline-end" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
