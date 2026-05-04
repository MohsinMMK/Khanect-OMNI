"use client";

import { useState, useCallback } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Label } from "@khanect/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Switch } from "@khanect/ui";
import { Separator } from "@khanect/ui";
import { X, Faders } from "@/components/icons/phosphor";

export interface StaffFilters {
  status?: "active" | "onboarding" | "terminated";
  hasPhone?: boolean;
  nationality?: string;
  location?: string;
}

interface StaffFilterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: StaffFilters;
  onFiltersChange: (filters: StaffFilters) => void;
}

export function StaffFilterSheet({
  open,
  onOpenChange,
  filters,
  onFiltersChange,
}: StaffFilterSheetProps) {
  const [local, setLocal] = useState<StaffFilters>(() => ({ ...filters }));

  const update = useCallback(<K extends keyof StaffFilters>(key: K, value: StaffFilters[K]) => {
    setLocal((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleApply = () => {
    onFiltersChange(local);
    onOpenChange(false);
  };

  const handleReset = () => {
    const empty: StaffFilters = {};
    setLocal(empty);
    onFiltersChange(empty);
  };

  const activeCount = Object.entries(filters).filter(([, v]) => v !== undefined && v !== "")
    .length;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:max-w-[400px] flex flex-col">
        <SheetHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Faders className="size-5 text-muted-foreground" />
            <SheetTitle>Filter Staff</SheetTitle>
          </div>
          <SheetDescription>Narrow results by status and contact details</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto flex flex-col gap-6 py-2">
          {/* Status */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="filter-status">Status</Label>
            <Select
              value={local.status ?? "any"}
              onValueChange={(value) =>
                update("status", value === "any" ? undefined : (value as StaffFilters["status"]))
              }
            >
              <SelectTrigger id="filter-status">
                <SelectValue placeholder="Any status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="onboarding">Onboarding</SelectItem>
                <SelectItem value="terminated">Terminated</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Nationality */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="filter-nationality">Nationality</Label>
            <Input
              id="filter-nationality"
              placeholder="e.g. American"
              value={local.nationality ?? ""}
              onChange={(e) => update("nationality", e.target.value || undefined)}
            />
          </div>

          {/* Location */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="filter-location">Location</Label>
            <Input
              id="filter-location"
              placeholder="e.g. Madrid, Spain"
              value={local.location ?? ""}
              onChange={(e) => update("location", e.target.value || undefined)}
            />
          </div>

          <Separator />

          {/* Toggles */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-0.5">
                <Label htmlFor="filter-has-phone" className="text-sm font-medium">
                  Has Phone
                </Label>
                <span className="text-xs text-muted-foreground">
                  Only show staff with a phone number
                </span>
              </div>
              <Switch
                id="filter-has-phone"
                checked={!!local.hasPhone}
                onCheckedChange={(checked) => update("hasPhone", checked || undefined)}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 pt-4 border-t flex gap-3">
          <Button variant="outline" className="flex-1" onClick={handleReset}>
            <X />
            Reset
          </Button>
          <Button className="flex-1" onClick={handleApply}>
            Apply Filters
            {activeCount > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center rounded-full bg-primary-foreground text-primary text-xs font-medium size-5">
                {activeCount}
              </span>
            )}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
