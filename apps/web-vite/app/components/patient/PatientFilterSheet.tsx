"use client";

import { useState, useCallback } from "react";
import {
  Drawer,
  DrawerPopup,
  DrawerHeader,
  DrawerPanel,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
  Button,
  Select,
  SelectPopup,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Input,
  Switch,
  Badge,
  Popover,
  PopoverPopup,
  PopoverTrigger,
  Calendar,
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  Field,
  FieldDescription,
  FieldLabel,
  Fieldset,
  FieldsetLegend,
  Separator,
} from "@khanect/ui";
import {
  ArrowUpDownIcon,
  CalendarIcon,
  ChevronDownIcon,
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

/** Sentinel select value meaning "no filter" for optional enum filters. */
const ANY = "any";

interface FilterOption {
  value: string;
  label: string;
}

const SORT_OPTIONS: FilterOption[] = [
  { value: "name", label: "Name" },
  { value: "createdAt", label: "Date added" },
  { value: "email", label: "Email" },
];

const GENDER_OPTIONS: FilterOption[] = [
  { value: ANY, label: "Any" },
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
];

const BLOOD_GROUP_OPTIONS: FilterOption[] = [
  { value: ANY, label: "Any" },
  ...BLOOD_GROUPS.map((bg) => ({ value: bg, label: bg })),
];

const SWITCH_FILTERS: {
  key: "hasAllergies" | "hasEmail" | "hasPhone";
  id: string;
  label: string;
  description: string;
}[] = [
  {
    key: "hasAllergies",
    id: "filter-allergies",
    label: "Has Allergies",
    description: "Only show patients with recorded allergies",
  },
  {
    key: "hasEmail",
    id: "filter-email",
    label: "Has Email",
    description: "Only show patients with an email address",
  },
  {
    key: "hasPhone",
    id: "filter-phone",
    label: "Has Phone",
    description: "Only show patients with a phone number",
  },
];

/** Section heading + helper copy shared by every filter group. */
function FilterSectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <>
      <FieldsetLegend>{title}</FieldsetLegend>
      <p className="text-sm text-muted-foreground">{description}</p>
    </>
  );
}

/** coss Select driven by `items` so the trigger shows the option label, not the raw value. */
function OptionSelect({
  id,
  ariaLabel,
  placeholder,
  options,
  value,
  onValueChange,
}: {
  id: string;
  ariaLabel?: string;
  placeholder: string;
  options: FilterOption[];
  value: string;
  onValueChange: (value: string | null) => void;
}) {
  return (
    <Select items={options} value={value} onValueChange={onValueChange}>
      <SelectTrigger id={id} className="w-full" aria-label={ariaLabel}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectPopup>
        <SelectGroup>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectPopup>
    </Select>
  );
}

/** Labelled date picker (Popover + Calendar) for the registered-date range. */
function DateFilterField({
  id,
  label,
  testId,
  value,
  onChange,
}: {
  id: string;
  label: string;
  testId: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Popover>
        <PopoverTrigger
          render={
            <Button
              id={id}
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal",
                !value && "text-muted-foreground",
              )}
              data-testid={testId}
            >
              <CalendarIcon data-icon="inline-start" />
              {value ? formatDisplayDate(parseDate(value)) : label}
            </Button>
          }
        />
        <PopoverPopup className="w-auto p-0" align="start" sideOffset={8}>
          <Calendar
            mode="single"
            selected={parseDate(value)}
            onSelect={(date) => onChange(formatDateISO(date))}
          />
        </PopoverPopup>
      </Popover>
    </Field>
  );
}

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
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup showCloseButton className="w-[min(100vw,504px)] max-w-[504px]">
        <DrawerHeader>
          <div className="flex items-center gap-2">
            <SlidersHorizontalIcon className="size-5 text-muted-foreground" />
            <DrawerTitle>Filter Patients</DrawerTitle>
          </div>
          <DrawerDescription>
            Narrow results by demographics, contact details, and registration date
          </DrawerDescription>
        </DrawerHeader>

        <DrawerPanel className="flex flex-col gap-6">
          <Fieldset className="flex flex-col gap-3">
            <FilterSectionHeader
              title="Quick filters"
              description="Shortcuts for the patient record checks staff use most often."
            />
            <div className="grid grid-cols-2 gap-2">
              {BUILT_IN_PRESETS.map((preset) => {
                const PresetIcon = preset.icon;

                return (
                  <Button
                    key={preset.label}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 justify-start px-3 text-left sm:h-9"
                    onClick={() => applyPreset(preset.filters)}
                    data-testid={`preset-${preset.label.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <PresetIcon data-icon="inline-start" />
                    <span className="truncate">{preset.label}</span>
                  </Button>
                );
              })}
            </div>
          </Fieldset>

          <Separator />

          <Fieldset className="flex flex-col gap-3">
            <FilterSectionHeader
              title="Registered date"
              description="Limit results to patients added during a specific date range."
            />
            <div className="grid grid-cols-2 gap-3">
              <DateFilterField
                id="filter-created-after"
                label="Start date"
                testId="created-after-trigger"
                value={local.createdAfter}
                onChange={(value) => update("createdAfter", value)}
              />
              <DateFilterField
                id="filter-created-before"
                label="End date"
                testId="created-before-trigger"
                value={local.createdBefore}
                onChange={(value) => update("createdBefore", value)}
              />
            </div>
          </Fieldset>

          <Separator />

          <Fieldset className="flex flex-col gap-3">
            <FilterSectionHeader
              title="Sort results"
              description="Change result order without adding to the active filter count."
            />
            <Field>
              <FieldLabel htmlFor="filter-sort" className="flex items-center gap-2">
                <ArrowUpDownIcon className="text-muted-foreground" />
                Sort by
              </FieldLabel>
              <OptionSelect
                id="filter-sort"
                ariaLabel="Sort by"
                placeholder="Sort by"
                options={SORT_OPTIONS}
                value={local.sortBy ?? "name"}
                onValueChange={(value) => {
                  update("sortBy", value == null ? undefined : (value as PatientFilters["sortBy"]));
                  if (!local.sortDirection) update("sortDirection", "asc");
                }}
              />
            </Field>
            <ToggleGroup
              value={[local.sortDirection ?? "asc"]}
              onValueChange={(value) => {
                const next = Array.isArray(value) ? value.at(-1) : value;
                update("sortDirection", next ? (next as PatientFilters["sortDirection"]) : "asc");
              }}
              variant="outline"
              size="sm"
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
          </Fieldset>

          <Separator />

          <Collapsible>
            <div className="flex flex-col gap-3">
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
              <CollapsiblePanel>
                <div className="flex flex-col gap-4 pt-1">
                  <Field>
                    <FieldLabel htmlFor="filter-gender">Gender</FieldLabel>
                    <OptionSelect
                      id="filter-gender"
                      placeholder="Any gender"
                      options={GENDER_OPTIONS}
                      value={local.gender ?? ANY}
                      onValueChange={(value) =>
                        update(
                          "gender",
                          value === ANY || value == null
                            ? undefined
                            : (value as PatientFilters["gender"]),
                        )
                      }
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="filter-blood">Blood Group</FieldLabel>
                    <OptionSelect
                      id="filter-blood"
                      placeholder="Any blood group"
                      options={BLOOD_GROUP_OPTIONS}
                      value={local.bloodGroup ?? ANY}
                      onValueChange={(value) =>
                        update("bloodGroup", value === ANY || value == null ? undefined : value)
                      }
                    />
                  </Field>

                  <Fieldset className="flex flex-col gap-2">
                    <FieldsetLegend className="text-sm font-medium">Age Range</FieldsetLegend>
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
                  </Fieldset>

                  {SWITCH_FILTERS.map((filter) => (
                    <Field
                      key={filter.key}
                      className="flex-row items-center justify-between gap-4"
                    >
                      <div className="flex flex-col gap-1">
                        <FieldLabel htmlFor={filter.id}>{filter.label}</FieldLabel>
                        <FieldDescription>{filter.description}</FieldDescription>
                      </div>
                      <Switch
                        id={filter.id}
                        checked={!!local[filter.key]}
                        onCheckedChange={(checked) => update(filter.key, checked || undefined)}
                      />
                    </Field>
                  ))}
                </div>
              </CollapsiblePanel>
            </div>
          </Collapsible>
        </DrawerPanel>

        <DrawerFooter className="grid grid-cols-2">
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
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
