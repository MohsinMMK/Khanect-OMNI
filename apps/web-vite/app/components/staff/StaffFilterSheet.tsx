"use client";

import { useState, useCallback } from "react";
import {
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
} from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Field, FieldDescription, FieldLabel } from "@khanect/ui";
import { Group, GroupSeparator } from "@khanect/ui";
import { Select, SelectPopup, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Switch } from "@khanect/ui";
import { Separator } from "@khanect/ui";
import { SaveIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";
import { Badge } from "@khanect/ui";

export interface StaffFilters {
  status?: "active" | "onboarding" | "terminated";
  hasPhone?: boolean;
  nationality?: string;
  location?: string;
}

const STATUS_ITEMS = [
  { value: "any", label: "Any" },
  { value: "active", label: "Active" },
  { value: "onboarding", label: "Onboarding" },
  { value: "terminated", label: "Terminated" },
];

const LS_STAFF_PRESETS_KEY = "khanect:staff-filter-presets";

function loadSavedPresets(): { label: string; filters: StaffFilters }[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LS_STAFF_PRESETS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

function savePresets(presets: { label: string; filters: StaffFilters }[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LS_STAFF_PRESETS_KEY, JSON.stringify(presets));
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
  const [savedPresets, setSavedPresets] = useState<{ label: string; filters: StaffFilters }[]>(() =>
    loadSavedPresets(),
  );
  const [presetName, setPresetName] = useState("");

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

  const applyPreset = (preset: StaffFilters) => {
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

  const activeCount = Object.entries(filters).filter(([, v]) => v !== undefined && v !== "").length;

  return (
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup showCloseButton className="w-[400px] sm:max-w-[400px]">
        <DrawerHeader>
          <div className="flex items-center gap-2">
            <SlidersHorizontalIcon className="size-5 text-muted-foreground" />
            <DrawerTitle>Filter Staff</DrawerTitle>
          </div>
          <DrawerDescription>Narrow results by status and contact details</DrawerDescription>
        </DrawerHeader>

        <DrawerPanel className="flex flex-col gap-6">
          {/* Saved presets */}
          {savedPresets.length > 0 && (
            <section aria-labelledby="staff-saved-presets" className="flex flex-col gap-2">
              <h3 id="staff-saved-presets" className="text-sm font-medium">
                Saved presets
              </h3>
              <div className="flex flex-wrap gap-2">
                {savedPresets.map((preset, idx) => (
                  <Group key={`${preset.label}-${idx}`} aria-label={`Preset ${preset.label}`}>
                    <Button variant="outline" size="sm" onClick={() => applyPreset(preset.filters)}>
                      {preset.label}
                    </Button>
                    <GroupSeparator />
                    <Button
                      variant="outline"
                      size="icon-sm"
                      aria-label={`Delete preset ${preset.label}`}
                      onClick={() => handleDeletePreset(idx)}
                    >
                      <XIcon />
                    </Button>
                  </Group>
                ))}
              </div>
            </section>
          )}

          {/* Save preset input */}
          <Field>
            <FieldLabel>Save current as preset</FieldLabel>
            <div className="flex w-full gap-2">
              <Input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Preset name..."
                className="flex-1"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleSavePreset}
                disabled={!presetName.trim()}
              >
                <SaveIcon data-icon="inline-start" />
                Save
              </Button>
            </div>
          </Field>

          <Separator />

          {/* Status */}
          <Field>
            <FieldLabel htmlFor="filter-status">Status</FieldLabel>
            <Select
              items={STATUS_ITEMS}
              value={local.status ?? "any"}
              onValueChange={(value) =>
                update(
                  "status",
                  value == null || value === "any" ? undefined : (value as StaffFilters["status"]),
                )
              }
            >
              <SelectTrigger id="filter-status">
                <SelectValue placeholder="Any status" />
              </SelectTrigger>
              <SelectPopup>
                {STATUS_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </Field>

          {/* Nationality */}
          <Field>
            <FieldLabel>Nationality</FieldLabel>
            <Input
              id="filter-nationality"
              placeholder="e.g. American"
              value={local.nationality ?? ""}
              onChange={(e) => update("nationality", e.target.value || undefined)}
            />
          </Field>

          {/* Location */}
          <Field>
            <FieldLabel>Location</FieldLabel>
            <Input
              id="filter-location"
              placeholder="e.g. Madrid, Spain"
              value={local.location ?? ""}
              onChange={(e) => update("location", e.target.value || undefined)}
            />
          </Field>

          <Separator />

          {/* Toggles: coss switch with description (p-switch-3), switch at the row end */}
          <Field className="flex-row items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <FieldLabel>Has Phone</FieldLabel>
              <FieldDescription>Only show staff with a phone number</FieldDescription>
            </div>
            <Switch
              id="filter-has-phone"
              checked={!!local.hasPhone}
              onCheckedChange={(checked) => update("hasPhone", checked || undefined)}
            />
          </Field>
        </DrawerPanel>

        {/* Footer */}
        <DrawerFooter>
          <Button variant="outline" className="flex-1" onClick={handleReset}>
            <XIcon data-icon="inline-start" />
            Reset
          </Button>
          <Button className="flex-1" onClick={handleApply}>
            Apply Filters
            {activeCount > 0 && <Badge variant="secondary">{activeCount}</Badge>}
          </Button>
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
