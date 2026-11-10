"use client";

import { useState } from "react";
import {
  Dialog,
  DialogPopup,
  DialogHeader,
  DialogPanel,
  DialogFooter,
  DialogTitle,
  Alert,
  AlertDescription,
  Badge,
  Button,
  Label,
  Textarea,
  Select,
  SelectPopup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  ToggleGroup,
  ToggleGroupItem,
} from "@khanect/ui";
import { useQuery } from "@tanstack/react-query";
import {
  labPanelsQueryOptions,
  useCreateLabOrderMutation,
  type DataLayerRuntime,
} from "@khanect/data-layer";
import { CircleAlertIcon, FlaskConicalIcon } from "lucide-react";

const PRIORITIES = ["routine", "urgent", "stat"] as const;
type Priority = (typeof PRIORITIES)[number];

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
  const [priority, setPriority] = useState<Priority>("routine");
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
      console.error("Lab order creation failed", e);
      setError("Couldn't create the lab order. Try again.");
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
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{patientName}</span>
            <Badge variant="outline">{patientId.slice(0, 8)}...</Badge>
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
                  <Badge key={test.id} variant="secondary">
                    {test.test_name}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Priority */}
          <div className="flex flex-col gap-1.5">
            <Label>Priority</Label>
            {/* One priority is always set: pressing the chosen one again keeps it. */}
            <ToggleGroup
              variant="outline"
              size="sm"
              aria-label="Priority"
              value={[priority]}
              onValueChange={(value: string[]) => {
                const next = PRIORITIES.find((p) => p === value[0]);
                if (next) setPriority(next);
              }}
            >
              {PRIORITIES.map((p) => (
                <ToggleGroupItem
                  key={p}
                  value={p}
                  // STAT is the critical priority: it keeps its destructive colour when chosen.
                  className={p === "stat" ? "data-pressed:text-destructive" : undefined}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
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
            <Alert variant="error">
              <CircleAlertIcon />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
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
