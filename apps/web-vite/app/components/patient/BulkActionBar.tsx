"use client";

import { Button } from "@khanect/ui";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";
import { cn } from "@khanect/ui";
import { X, Download, Users } from "@/components/icons/phosphor";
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
        "flex flex-col gap-3 rounded-lg border bg-card p-3 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
      data-testid="patient-bulk-toolbar"
    >
      <div className="flex items-center gap-2 text-sm">
        <Users className="size-4 text-muted-foreground" />
        <span className="font-medium">
          {count} patient{count === 1 ? "" : "s"} selected
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onClear} className="gap-1.5">
          <X className="size-3.5" />
          Clear
        </Button>
        <Button variant="outline" size="sm" onClick={onExport} className="gap-1.5">
          <Download className="size-3.5" />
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
