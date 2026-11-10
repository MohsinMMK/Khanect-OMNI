"use client";

import { useState, useCallback } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
  Button,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Input,
  Switch,
  Badge,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Calendar,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@khanect/ui";
import {
  CalendarIcon,
  ChevronDownIcon,
  ChevronsUpDownIcon,
  IdCardIcon,
  type LucideIcon,
  MailIcon,
  PhoneIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "lucide-react";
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
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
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

const BUILT_IN_PRESETS: { label: string; icon: LucideIcon; filters: PatientFilters }[] = [
  {
    label: "Recently added",
    icon: CalendarIcon,
    filters: { createdAfter: daysAgo(30), sortBy: "createdAt", sortDirection: "desc" },
  },
  {
    label: "Missing email",
    icon: MailIcon,
    filters: { missingEmail: true },
  },
  {
    label: "Missing phone",
    icon: PhoneIcon,
    filters: { missingPhone: true },
  },
  {
    label: "Has ABHA",
    icon: IdCardIcon,
    filters: { hasAbha: true },
  },
];

const ADVANCED_FILTER_KEYS: (keyof PatientFilters)[] = [
  "gender",
  "bloodGroup",
  "minAge",
  "maxAge",
  "hasAllergies",
  "hasEmail",
  "hasPhone",
];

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
  return count;
}

export function PatientFilterSheet({
  open,
  onOpenChange,
  filters,
  onFiltersChange,
}: PatientFilterSheetProps) {
  const [local, setLocal] = useState<PatientFilters>(() => ({ ...filters }));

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

  const activeCount = countActiveFilters(local);
  const advancedCount = ADVANCED_FILTER_KEYS.reduce((count, key) => {
    const value = local[key];
    if (value === undefined || value === false || value === "") return count;
    return count + 1;
  }, 0);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[min(100vw,504px)] max-w-[504px] data-[side=right]:sm:max-w-[504px]">
        <SheetHeader>
          <div className="flex items-center gap-2">
            <SlidersHorizontalIcon className="size-5 text-muted-foreground" />
            <SheetTitle>Filter Patients</SheetTitle>
          </div>
          <SheetDescription>
            Narrow results by demographics, contact details, and registration date
          </SheetDescription>
        </SheetHeader>

        <FieldGroup className="flex-1 overflow-y-auto px-6 py-1">
          <FieldSet>
            <FieldLegend variant="legend">Quick filters</FieldLegend>
            <FieldDescription>
              Shortcuts for the patient record checks staff use most often.
            </FieldDescription>
            <div className="grid grid-cols-2 gap-2">
              {BUILT_IN_PRESETS.map((preset) => {
                const PresetIcon = preset.icon;

                return (
                  <Button
                    key={preset.label}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 justify-start px-3 text-left"
                    onClick={() => applyPreset(preset.filters)}
                    data-testid={`preset-${preset.label.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <PresetIcon data-icon="inline-start" />
                    <span className="truncate">{preset.label}</span>
                  </Button>
                );
              })}
            </div>
          </FieldSet>

          <FieldSeparator />

          <FieldSet>
            <FieldLegend variant="legend">Registered date</FieldLegend>
            <FieldDescription>
              Limit results to patients added during a specific date range.
            </FieldDescription>
            <FieldGroup className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel htmlFor="filter-created-after">Start date</FieldLabel>
                <Popover>
                  <PopoverTrigger
                    render={
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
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
                  <PopoverContent className="w-auto p-0" align="start" sideOffset={8}>
                    <Calendar
                      mode="single"
                      selected={parseDate(local.createdAfter)}
                      onSelect={(date) => update("createdAfter", formatDateISO(date))}
                    />
                  </PopoverContent>
                </Popover>
              </Field>
              <Field>
                <FieldLabel htmlFor="filter-created-before">End date</FieldLabel>
                <Popover>
                  <PopoverTrigger
                    render={
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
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
                  <PopoverContent className="w-auto p-0" align="start" sideOffset={8}>
                    <Calendar
                      mode="single"
                      selected={parseDate(local.createdBefore)}
                      onSelect={(date) => update("createdBefore", formatDateISO(date))}
                    />
                  </PopoverContent>
                </Popover>
              </Field>
            </FieldGroup>
          </FieldSet>

          <FieldSeparator />

          <FieldSet>
            <FieldLegend variant="legend">Sort results</FieldLegend>
            <FieldDescription>
              Change result order without adding to the active filter count.
            </FieldDescription>
            <Field>
              <FieldLabel htmlFor="filter-sort" className="flex items-center gap-2">
                <ChevronsUpDownIcon className="text-muted-foreground" />
                Sort by
              </FieldLabel>
              <Select
                value={local.sortBy ?? "name"}
                onValueChange={(value) => {
                  update("sortBy", value == null ? undefined : (value as PatientFilters["sortBy"]));
                  if (!local.sortDirection) update("sortDirection", "asc");
                }}
              >
                <SelectTrigger id="filter-sort" className="w-full" aria-label="Sort by">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="name">Name</SelectItem>
                    <SelectItem value="createdAt">Date added</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <ToggleGroup
              value={[local.sortDirection ?? "asc"]}
              onValueChange={(value) => {
                const next = Array.isArray(value) ? value.at(-1) : value;
                update("sortDirection", next ? (next as PatientFilters["sortDirection"]) : "asc");
              }}
              variant="outline"
              size="sm"
              spacing={1}
              className="grid w-full grid-cols-2"
              data-testid="sort-direction"
            >
              <ToggleGroupItem value="asc" className="w-full" data-testid="sort-asc">
                Ascending
              </ToggleGroupItem>
              <ToggleGroupItem value="desc" className="w-full" data-testid="sort-desc">
                Descending
              </ToggleGroupItem>
            </ToggleGroup>
          </FieldSet>

          <FieldSeparator />

          <Collapsible>
            <FieldSet className="gap-3">
              <CollapsibleTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    className="group w-full justify-between px-0"
                  >
                    <span className="flex items-center gap-2">
                      Advanced filters
                      {advancedCount > 0 ? (
                        <Badge variant="secondary" className="h-5 px-2 text-xs">
                          {advancedCount} active
                        </Badge>
                      ) : null}
                    </span>
                    <ChevronDownIcon className="transition-transform group-aria-expanded:rotate-180" />
                  </Button>
                }
              />
              <CollapsibleContent>
                <FieldGroup className="gap-4 pt-1">
                  <Field>
                    <FieldLabel htmlFor="filter-gender">Gender</FieldLabel>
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
                      <SelectTrigger id="filter-gender" className="w-full">
                        <SelectValue placeholder="Any gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="any">Any</SelectItem>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                          <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="filter-blood">Blood Group</FieldLabel>
                    <Select
                      value={local.bloodGroup ?? "any"}
                      onValueChange={(value) =>
                        update("bloodGroup", value === "any" || value == null ? undefined : value)
                      }
                    >
                      <SelectTrigger id="filter-blood" className="w-full">
                        <SelectValue placeholder="Any blood group" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="any">Any</SelectItem>
                          {BLOOD_GROUPS.map((bg) => (
                            <SelectItem key={bg} value={bg}>
                              {bg}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>

                  <FieldSet className="gap-2">
                    <FieldLegend variant="label">Age Range</FieldLegend>
                    <div className="flex items-center gap-3">
                      <Field className="flex-1 gap-1.5">
                        <FieldLabel className="text-xs text-muted-foreground">Min</FieldLabel>
                        <Input
                          type="number"
                          min={0}
                          max={120}
                          placeholder="0"
                          value={local.minAge ?? ""}
                          onChange={(e) =>
                            update(
                              "minAge",
                              e.target.value === "" ? undefined : Number(e.target.value),
                            )
                          }
                        />
                      </Field>
                      <span className="pt-5 text-muted-foreground">-</span>
                      <Field className="flex-1 gap-1.5">
                        <FieldLabel className="text-xs text-muted-foreground">Max</FieldLabel>
                        <Input
                          type="number"
                          min={0}
                          max={120}
                          placeholder="120"
                          value={local.maxAge ?? ""}
                          onChange={(e) =>
                            update(
                              "maxAge",
                              e.target.value === "" ? undefined : Number(e.target.value),
                            )
                          }
                        />
                      </Field>
                    </div>
                  </FieldSet>

                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldLabel htmlFor="filter-allergies">Has Allergies</FieldLabel>
                      <FieldDescription className="text-xs">
                        Only show patients with recorded allergies
                      </FieldDescription>
                    </FieldContent>
                    <Switch
                      id="filter-allergies"
                      checked={!!local.hasAllergies}
                      onCheckedChange={(checked) => update("hasAllergies", checked || undefined)}
                    />
                  </Field>

                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldLabel htmlFor="filter-email">Has Email</FieldLabel>
                      <FieldDescription className="text-xs">
                        Only show patients with an email address
                      </FieldDescription>
                    </FieldContent>
                    <Switch
                      id="filter-email"
                      checked={!!local.hasEmail}
                      onCheckedChange={(checked) => update("hasEmail", checked || undefined)}
                    />
                  </Field>

                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldLabel htmlFor="filter-phone">Has Phone</FieldLabel>
                      <FieldDescription className="text-xs">
                        Only show patients with a phone number
                      </FieldDescription>
                    </FieldContent>
                    <Switch
                      id="filter-phone"
                      checked={!!local.hasPhone}
                      onCheckedChange={(checked) => update("hasPhone", checked || undefined)}
                    />
                  </Field>
                </FieldGroup>
              </CollapsibleContent>
            </FieldSet>
          </Collapsible>
        </FieldGroup>

        <SheetFooter className="grid grid-cols-2 border-t">
          <Button variant="outline" onClick={handleReset} data-testid="filter-reset">
            <XIcon data-icon="inline-start" />
            Reset
          </Button>
          <Button onClick={handleApply} data-testid="filter-apply">
            Apply Filters
            {activeCount > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center rounded-full bg-primary-foreground text-primary text-xs font-medium size-5">
                {activeCount}
              </span>
            )}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
