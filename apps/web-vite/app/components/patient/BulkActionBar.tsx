"use client";

import { Button } from "@khanect/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";
import { cn } from "@khanect/ui";
import { DownloadIcon, UsersIcon, XIcon } from "lucide-react";
import type { PatientStatus } from "./PatientStatusTabs";

export type BulkPatientStatus = Exclude<PatientStatus, "all" | "admitted">;

interface BulkActionBarProps {
  count: number;
  onClear: () => void;
  onExport: () => void;
  onUpdateStatus: (status: BulkPatientStatus) => void;
  className?: string;
}

export function BulkActionBar({
  count,
  onClear,
  onExport,
  onUpdateStatus,
  className,
}: BulkActionBarProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-3xl border bg-card p-3 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
      data-testid="patient-bulk-toolbar"
    >
      <div className="flex items-center gap-2 text-sm">
        <UsersIcon className="size-4 text-muted-foreground" />
        <span className="font-medium">
          {count} patient{count === 1 ? "" : "s"} selected
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onClear} className="gap-1.5">
          <XIcon data-icon="inline-start" />
          Clear
        </Button>
        <Button variant="outline" size="sm" onClick={onExport} className="gap-1.5">
          <DownloadIcon data-icon="inline-start" />
          Export CSV
        </Button>
        <Select onValueChange={(v) => onUpdateStatus(v as BulkPatientStatus)}>
          <SelectTrigger className="h-8 w-[140px] text-xs">
            <SelectValue placeholder="Update Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active" className="text-xs">
              Active
            </SelectItem>
            <SelectItem value="discharged" className="text-xs">
              Discharged
            </SelectItem>
            <SelectItem value="critical" className="text-xs">
              Critical
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
