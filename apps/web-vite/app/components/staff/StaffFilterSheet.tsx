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
import { Label } from "@khanect/ui";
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
                      <XIcon className="size-3" />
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
                <SaveIcon data-icon="inline-start" />
                Save
              </Button>
            </div>
          </div>

          <Separator />

          {/* Status */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="filter-status">Status</Label>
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
        </DrawerPanel>

        {/* Footer */}
        <DrawerFooter>
          <Button variant="outline" className="flex-1" onClick={handleReset}>
            <XIcon data-icon="inline-start" />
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
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
