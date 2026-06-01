"use client";

import { useState, useCallback } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  Button,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Input,
  Switch,
  Separator,
  Badge,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Calendar,
} from "@khanect/ui";
import {
  X,
  Faders,
  Calendar as CalendarIcon,
  CaretUpDown,
  IdentificationCard,
  FloppyDisk,
  Building,
  CheckCircle,
  Warning,
} from "@/components/icons/hugeicons";
import { cn } from "@khanect/ui";
import { ToggleGroup, ToggleGroupItem } from "@khanect/ui";
import type { PatientFilters } from "../../lib/patients/patient-filters";
export type { PatientFilters } from "../../lib/patients/patient-filters";

interface PatientFilterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: PatientFilters;
  onFiltersChange: (filters: PatientFilters) => void;
}

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function parseDate(str: string | undefined): Date | undefined {
  if (!str) return undefined;
  const d = new Date(str);
  return isNaN(d.getTime()) ? undefined : d;
}

function formatDateISO(date: Date | undefined | null): string | undefined {
  if (!date) return undefined;
  return date.toISOString().split("T")[0];
}

function formatDisplayDate(date: Date | undefined): string {
  if (!date) return "";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return formatDateISO(d) ?? "";
}

const LS_PRESETS_KEY = "khanect:patient-filter-presets";

function loadSavedPresets(): { label: string; filters: PatientFilters }[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LS_PRESETS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

function savePresets(presets: { label: string; filters: PatientFilters }[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LS_PRESETS_KEY, JSON.stringify(presets));
}

const BUILT_IN_PRESETS: { label: string; icon: React.ReactNode; filters: PatientFilters }[] = [
  {
    label: "Recently added",
    icon: <CalendarIcon className="size-3" />,
    filters: { createdAfter: daysAgo(30), sortBy: "createdAt", sortDirection: "desc" },
  },
  {
    label: "Missing email",
    icon: <X className="size-3" />,
    filters: { missingEmail: true },
  },
  {
    label: "Missing phone",
    icon: <X className="size-3" />,
    filters: { missingPhone: true },
  },
  {
    label: "Has ABHA",
    icon: <IdentificationCard className="size-3" />,
    filters: { hasAbha: true },
  },
];

const DEPARTMENTS = ["Cardiology", "Neurology", "Orthopedics", "General"];

export function countActiveFilters(f: PatientFilters): number {
  let count = 0;
  if (f.gender) count++;
  if (f.bloodGroup) count++;
  if (f.minAge !== undefined) count++;
  if (f.maxAge !== undefined) count++;
  if (f.hasAllergies) count++;
  if (f.hasEmail) count++;
  if (f.hasPhone) count++;
  if (f.missingEmail) count++;
  if (f.missingPhone) count++;
  if (f.hasAbha) count++;
  if (f.createdAfter) count++;
  if (f.createdBefore) count++;
  if (f.department && f.department.length > 0) count++;
  if (f.status) count++;
  if (f.priority) count++;
  return count;
}

export function PatientFilterSheet({
  open,
  onOpenChange,
  filters,
  onFiltersChange,
}: PatientFilterSheetProps) {
  const [local, setLocal] = useState<PatientFilters>(() => ({ ...filters }));
  const [savedPresets, setSavedPresets] = useState<{ label: string; filters: PatientFilters }[]>(
    () => loadSavedPresets(),
  );
  const [presetName, setPresetName] = useState("");

  const update = useCallback(<K extends keyof PatientFilters>(key: K, value: PatientFilters[K]) => {
    setLocal((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleApply = () => {
    onFiltersChange(local);
    onOpenChange(false);
  };

  const handleReset = () => {
    const empty: PatientFilters = {};
    setLocal(empty);
    onFiltersChange(empty);
  };

  const applyPreset = (preset: PatientFilters) => {
    const next = { ...preset };
    setLocal(next);
    onFiltersChange(next);
  };

  const handleSavePreset = () => {
    const name = presetName.trim();
    if (!name) return;
    const next = [...savedPresets, { label: name, filters: { ...local } }];
    setSavedPresets(next);
    savePresets(next);
    setPresetName("");
  };

  const handleDeletePreset = (index: number) => {
    const next = savedPresets.filter((_, i) => i !== index);
    setSavedPresets(next);
    savePresets(next);
  };

  const activeCount = countActiveFilters(filters);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:max-w-[400px] flex flex-col">
        <SheetHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Faders className="size-5 text-muted-foreground" />
            <SheetTitle>Filter Patients</SheetTitle>
          </div>
          <SheetDescription>
            Narrow results by demographics, contact details, and registration date
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto flex flex-col gap-6 py-2">
          {/* Presets */}
          <div className="flex flex-col gap-2">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">
              Quick filters
            </Label>
            <div className="flex flex-wrap gap-2">
              {BUILT_IN_PRESETS.map((preset) => (
                <Badge
                  key={preset.label}
                  variant="outline"
                  className="cursor-pointer gap-1.5 py-1.5 hover:bg-muted transition-colors"
                  onClick={() => applyPreset(preset.filters)}
                  data-testid={`preset-${preset.label.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  {preset.icon}
                  {preset.label}
                </Badge>
              ))}
            </div>
          </div>

          {/* Saved presets */}
          {savedPresets.length > 0 && (
            <div className="flex flex-col gap-2">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                Saved presets
              </Label>
              <div className="flex flex-wrap gap-2">
                {savedPresets.map((preset, idx) => (
                  <Badge
                    key={`${preset.label}-${idx}`}
                    variant="secondary"
                    className="cursor-pointer gap-1.5 py-1.5 hover:bg-muted transition-colors pr-1"
                    onClick={() => applyPreset(preset.filters)}
                  >
                    {preset.label}
                    <span
                      className="inline-flex items-center justify-center rounded-full bg-secondary-foreground/10 size-4"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeletePreset(idx);
                      }}
                      role="button"
                      aria-label={`Delete preset ${preset.label}`}
                    >
                      <X className="size-3" />
                    </span>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Save preset input */}
          <div className="flex flex-col gap-2">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">
              Save current as preset
            </Label>
            <div className="flex gap-2">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Preset name..."
                className="h-9 flex-1 rounded-2xl border border-input bg-background px-3 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleSavePreset}
                disabled={!presetName.trim()}
              >
                <FloppyDisk data-icon="inline-start" />
                Save
              </Button>
            </div>
          </div>

          <Separator />

          {/* Sort */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="filter-sort" className="flex items-center gap-2">
              <CaretUpDown className="size-4 text-muted-foreground" />
              Sort by
            </Label>
            <Select
              value={local.sortBy ?? "name"}
              onValueChange={(value) => {
                update("sortBy", value == null ? undefined : (value as PatientFilters["sortBy"]));
                if (!local.sortDirection) update("sortDirection", "asc");
              }}
            >
              <SelectTrigger id="filter-sort">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="createdAt">Date added</SelectItem>
                <SelectItem value="email">Email</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={
                  local.sortDirection === "asc" || !local.sortDirection ? "secondary" : "outline"
                }
                size="sm"
                className="flex-1"
                onClick={() => update("sortDirection", "asc")}
                data-testid="sort-asc"
              >
                Ascending
              </Button>
              <Button
                type="button"
                variant={local.sortDirection === "desc" ? "secondary" : "outline"}
                size="sm"
                className="flex-1"
                onClick={() => update("sortDirection", "desc")}
                data-testid="sort-desc"
              >
                Descending
              </Button>
            </div>
          </div>

          <Separator />

          {/* Gender */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="filter-gender">Gender</Label>
            <Select
              value={local.gender ?? "any"}
              onValueChange={(value) =>
                update(
                  "gender",
                  value === "any" || value == null
                    ? undefined
                    : (value as PatientFilters["gender"]),
                )
              }
            >
              <SelectTrigger id="filter-gender">
                <SelectValue placeholder="Any gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any</SelectItem>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
                <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Blood Group */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="filter-blood">Blood Group</Label>
            <Select
              value={local.bloodGroup ?? "any"}
              onValueChange={(value) =>
                update("bloodGroup", value === "any" || value == null ? undefined : value)
              }
            >
              <SelectTrigger id="filter-blood">
                <SelectValue placeholder="Any blood group" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any</SelectItem>
                {BLOOD_GROUPS.map((bg) => (
                  <SelectItem key={bg} value={bg}>
                    {bg}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Age Range */}
          <div className="flex flex-col gap-2">
            <Label>Age Range</Label>
            <div className="flex items-center gap-3">
              <div className="flex-1 flex flex-col gap-1.5">
                <Label className="text-xs text-muted-foreground">Min</Label>
                <Input
                  type="number"
                  min={0}
                  max={120}
                  placeholder="0"
                  value={local.minAge ?? ""}
                  onChange={(e) =>
                    update("minAge", e.target.value === "" ? undefined : Number(e.target.value))
                  }
                />
              </div>
              <span className="text-muted-foreground pt-5">–</span>
              <div className="flex-1 flex flex-col gap-1.5">
                <Label className="text-xs text-muted-foreground">Max</Label>
                <Input
                  type="number"
                  min={0}
                  max={120}
                  placeholder="120"
                  value={local.maxAge ?? ""}
                  onChange={(e) =>
                    update("maxAge", e.target.value === "" ? undefined : Number(e.target.value))
                  }
                />
              </div>
            </div>
          </div>

          {/* Department */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="filter-department" className="flex items-center gap-2">
              <Building className="size-4 text-muted-foreground" />
              Department
            </Label>
            <ToggleGroup
              id="filter-department"
              multiple
              value={local.department ?? []}
              onValueChange={(value) => update("department", value.length > 0 ? value : undefined)}
              variant="outline"
              size="sm"
              spacing={1}
              className="flex-wrap"
            >
              {DEPARTMENTS.map((dept) => (
                <ToggleGroupItem key={dept} value={dept}>
                  {dept}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          {/* Status */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="filter-status" className="flex items-center gap-2">
              <CheckCircle className="size-4 text-muted-foreground" />
              Status
            </Label>
            <Select
              value={local.status ?? "any"}
              onValueChange={(value) =>
                update(
                  "status",
                  value === "any" || value == null
                    ? undefined
                    : (value as PatientFilters["status"]),
                )
              }
            >
              <SelectTrigger id="filter-status">
                <SelectValue placeholder="Any status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="discharged">Discharged</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Priority */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="filter-priority" className="flex items-center gap-2">
              <Warning className="size-4 text-muted-foreground" />
              Priority
            </Label>
            <Select
              value={local.priority ?? "any"}
              onValueChange={(value) =>
                update(
                  "priority",
                  value === "any" || value == null
                    ? undefined
                    : (value as PatientFilters["priority"]),
                )
              }
            >
              <SelectTrigger id="filter-priority">
                <SelectValue placeholder="Any priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="emergency">Emergency</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Created Date Range */}
          <div className="flex flex-col gap-2">
            <Label className="flex items-center gap-2">
              <CalendarIcon className="size-4 text-muted-foreground" />
              Registered between
            </Label>
            <div className="flex items-center gap-3">
              <Popover>
                <PopoverTrigger
                  render={
                    <Button
                      variant="outline"
                      className={cn(
                        "flex-1 justify-start text-left font-normal h-10",
                        !local.createdAfter && "text-muted-foreground",
                      )}
                      data-testid="created-after-trigger"
                    >
                      <CalendarIcon data-icon="inline-start" />
                      {local.createdAfter
                        ? formatDisplayDate(parseDate(local.createdAfter))
                        : "Start date"}
                    </Button>
                  }
                />
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    captionLayout="dropdown"
                    selected={parseDate(local.createdAfter)}
                    onSelect={(date) => update("createdAfter", formatDateISO(date))}
                    className="rounded-lg border"
                  />
                </PopoverContent>
              </Popover>
              <span className="text-muted-foreground">–</span>
              <Popover>
                <PopoverTrigger
                  render={
                    <Button
                      variant="outline"
                      className={cn(
                        "flex-1 justify-start text-left font-normal h-10",
                        !local.createdBefore && "text-muted-foreground",
                      )}
                      data-testid="created-before-trigger"
                    >
                      <CalendarIcon data-icon="inline-start" />
                      {local.createdBefore
                        ? formatDisplayDate(parseDate(local.createdBefore))
                        : "End date"}
                    </Button>
                  }
                />
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    captionLayout="dropdown"
                    selected={parseDate(local.createdBefore)}
                    onSelect={(date) => update("createdBefore", formatDateISO(date))}
                    className="rounded-lg border"
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <Separator />

          {/* Toggles */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-0.5">
                <Label htmlFor="filter-allergies" className="text-sm font-medium">
                  Has Allergies
                </Label>
                <span className="text-xs text-muted-foreground">
                  Only show patients with recorded allergies
                </span>
              </div>
              <Switch
                id="filter-allergies"
                checked={!!local.hasAllergies}
                onCheckedChange={(checked) => update("hasAllergies", checked || undefined)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-0.5">
                <Label htmlFor="filter-email" className="text-sm font-medium">
                  Has Email
                </Label>
                <span className="text-xs text-muted-foreground">
                  Only show patients with an email address
                </span>
              </div>
              <Switch
                id="filter-email"
                checked={!!local.hasEmail}
                onCheckedChange={(checked) => update("hasEmail", checked || undefined)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-0.5">
                <Label htmlFor="filter-phone" className="text-sm font-medium">
                  Has Phone
                </Label>
                <span className="text-xs text-muted-foreground">
                  Only show patients with a phone number
                </span>
              </div>
              <Switch
                id="filter-phone"
                checked={!!local.hasPhone}
                onCheckedChange={(checked) => update("hasPhone", checked || undefined)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-0.5">
                <Label htmlFor="filter-missing-email" className="text-sm font-medium">
                  Missing Email
                </Label>
                <span className="text-xs text-muted-foreground">
                  Only show patients without an email address
                </span>
              </div>
              <Switch
                id="filter-missing-email"
                checked={!!local.missingEmail}
                onCheckedChange={(checked) => update("missingEmail", checked || undefined)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-0.5">
                <Label htmlFor="filter-missing-phone" className="text-sm font-medium">
                  Missing Phone
                </Label>
                <span className="text-xs text-muted-foreground">
                  Only show patients without a phone number
                </span>
              </div>
              <Switch
                id="filter-missing-phone"
                checked={!!local.missingPhone}
                onCheckedChange={(checked) => update("missingPhone", checked || undefined)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-0.5">
                <Label htmlFor="filter-abha" className="text-sm font-medium">
                  Has ABHA
                </Label>
                <span className="text-xs text-muted-foreground">
                  Only show patients with an ABHA ID
                </span>
              </div>
              <Switch
                id="filter-abha"
                checked={!!local.hasAbha}
                onCheckedChange={(checked) => update("hasAbha", checked || undefined)}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 pt-4 border-t flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleReset}
            data-testid="filter-reset"
          >
            <X data-icon="inline-start" />
            Reset
          </Button>
          <Button className="flex-1" onClick={handleApply} data-testid="filter-apply">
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
