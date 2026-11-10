"use client";

import { useState } from "react";
import {
  Dialog,
  DialogPopup,
  DialogHeader,
  DialogPanel,
  DialogFooter,
  DialogTitle,
  Button,
  Label,
  Textarea,
  Select,
  SelectPopup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";
import { useQuery } from "@tanstack/react-query";
import {
  labPanelsQueryOptions,
  useCreateLabOrderMutation,
  type DataLayerRuntime,
} from "@khanect/data-layer";
import { CircleAlertIcon, FlaskConicalIcon } from "lucide-react";

interface NewLabOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientId: string;
  patientName: string;
  runtime: DataLayerRuntime;
}

export function NewLabOrderDialog({
  open,
  onOpenChange,
  patientId,
  patientName,
  runtime,
}: NewLabOrderDialogProps) {
  const { data: panelsData, isLoading: panelsLoading } = useQuery(labPanelsQueryOptions(runtime));
  const createMutation = useCreateLabOrderMutation(runtime);

  const [panelId, setPanelId] = useState<string>("");
  const [priority, setPriority] = useState<"routine" | "urgent" | "stat">("routine");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const panels = panelsData?.panels ?? [];
  const selectedPanel = panels.find((p) => p.id === panelId);
  const panelItems = panels.map((p) => ({ value: p.id, label: p.name }));

  async function handleSubmit() {
    setError("");

    if (!panelId) {
      setError("Please select a lab panel");
      return;
    }

    try {
      await createMutation.mutateAsync({
        patientId,
        patientName,
        panelId,
        panelName: selectedPanel?.name ?? "Unknown Panel",
        priority,
        notes: notes.trim() || undefined,
      });
      onOpenChange(false);
      // Reset form
      setPanelId("");
      setPriority("routine");
      setNotes("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create lab order");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPopup className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FlaskConicalIcon className="size-5" />
            New Lab Order
          </DialogTitle>
        </DialogHeader>

        <DialogPanel className="flex flex-col gap-5">
          {/* Patient info */}
          <div className="flex items-center gap-2 rounded-3xl bg-muted/50 p-3">
            <span className="text-sm font-medium">{patientName}</span>
            <span className="text-xs text-muted-foreground">({patientId.slice(0, 8)}...)</span>
          </div>

          {/* Panel selector */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="lab-panel">Lab Panel</Label>
            <Select
              items={panelItems}
              value={panelId}
              onValueChange={(value: string | null) => setPanelId(value ?? "")}
            >
              <SelectTrigger id="lab-panel">
                <SelectValue
                  placeholder={panelsLoading ? "Loading panels..." : "Select a panel..."}
                />
              </SelectTrigger>
              <SelectPopup>
                {panels.map(
                  (panel: {
                    id: string;
                    name: string;
                    description?: string | null;
                    tests: { id: string; test_name: string }[];
                  }) => (
                    <SelectItem key={panel.id} value={panel.id}>
                      <div className="flex flex-col">
                        <span className="text-sm">{panel.name}</span>
                        {panel.description && (
                          <span className="text-xs text-muted-foreground">{panel.description}</span>
                        )}
                      </div>
                    </SelectItem>
                  ),
                )}
              </SelectPopup>
            </Select>
            {selectedPanel && selectedPanel.tests.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1">
                {selectedPanel.tests.map((test: { id: string; test_name: string }) => (
                  <span
                    key={test.id}
                    className="inline-flex items-center rounded-2xl bg-muted px-2 py-0.5 text-xs font-medium"
                  >
                    {test.test_name}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Priority */}
          <div className="flex flex-col gap-1.5">
            <Label>Priority</Label>
            <div className="flex gap-2">
              {(["routine", "urgent", "stat"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPriority(p)}
                  className={`rounded-2xl px-3 py-1.5 text-xs font-medium transition-colors ${
                    priority === p
                      ? p === "stat"
                        ? "bg-destructive/10 text-destructive"
                        : p === "urgent"
                          ? "bg-muted text-muted-foreground"
                          : "bg-primary/10 text-primary"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="lab-notes">Notes</Label>
            <Textarea
              id="lab-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional clinical notes for the lab"
              rows={3}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">
              <CircleAlertIcon className="size-4 shrink-0" />
              {error}
            </div>
          )}
        </DialogPanel>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={createMutation.isPending || panelsLoading}>
            {createMutation.isPending ? "Creating..." : "Create Order"}
          </Button>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}
