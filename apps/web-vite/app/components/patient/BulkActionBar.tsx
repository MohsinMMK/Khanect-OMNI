"use client";

import { Button } from "@khanect/ui";
import { Select, SelectPopup, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";
import { cn } from "@khanect/ui";
import { DownloadIcon, UsersIcon, XIcon } from "lucide-react";
import type { PatientStatus } from "./PatientStatusTabs";

export type BulkPatientStatus = Exclude<PatientStatus, "all" | "admitted">;

const BULK_STATUS_ITEMS: { value: BulkPatientStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "discharged", label: "Discharged" },
  { value: "critical", label: "Critical" },
];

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
        <Select
          items={BULK_STATUS_ITEMS}
          onValueChange={(v) => {
            if (v) onUpdateStatus(v as BulkPatientStatus);
          }}
        >
          <SelectTrigger className="h-8 w-[140px] text-xs">
            <SelectValue placeholder="Update Status" />
          </SelectTrigger>
          <SelectPopup>
            {BULK_STATUS_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value} className="text-xs">
                {item.label}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
      </div>
    </div>
  );
}
