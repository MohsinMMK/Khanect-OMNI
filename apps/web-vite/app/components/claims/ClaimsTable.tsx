"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Skeleton } from "@khanect/ui";
import type { InsuranceClaim } from "@khanect/data-layer";
import { ClaimStatusBadge } from "./ClaimStatusBadge";
import { Eye, FileText } from "@/components/icons/phosphor";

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
        <FileText className="size-8 text-muted-foreground" />
        <p className="mt-3 text-sm font-medium text-muted-foreground">No claims found</p>
        <p className="text-xs text-muted-foreground">
          Create a new insurance claim to get started.
        </p>
      </div>
    );
  }

  return (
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
                  <Eye className="size-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
