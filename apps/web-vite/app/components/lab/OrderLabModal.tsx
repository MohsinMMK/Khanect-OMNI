/**
 * Order Lab Modal — create a lab order from patient context or fulfillment board.
 */

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogPopup,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogPanel,
} from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Label } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Textarea } from "@khanect/ui";
import { Select, SelectPopup, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";
import { Alert, AlertDescription } from "@khanect/ui";
import { CircleAlertIcon, DropletIcon } from "lucide-react";
import { useLabPanelsQuery, type DataLayerRuntime } from "@khanect/data-layer";
import { createLabOrderServerFn } from "@/lib/server-fns/lab";
import type { CreateLabOrderInput } from "@khanect/data-layer";

type LabPriority = CreateLabOrderInput["priority"];

const PRIORITY_ITEMS: { label: string; value: LabPriority }[] = [
  { label: "Routine", value: "routine" },
  { label: "Urgent", value: "urgent" },
  { label: "STAT", value: "stat" },
];

interface OrderLabModalProps {
  open: boolean;
  onClose: () => void;
  patientId: string;
  patientName: string;
  wardId?: string;
  wardName?: string;
  bedName?: string;
  runtime: DataLayerRuntime;
}

export function OrderLabModal({
  open,
  onClose,
  patientId,
  patientName,
  wardId,
  wardName,
  bedName,
  runtime,
}: OrderLabModalProps) {
  const { data: panelsData } = useLabPanelsQuery(runtime);

  const [panelId, setPanelId] = useState<string>("");
  const [panelName, setPanelName] = useState<string>("");
  const [priority, setPriority] = useState<LabPriority>("routine");
  const [notes, setNotes] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const createOrder = useMutation({
    mutationFn: (input: CreateLabOrderInput) =>
      createLabOrderServerFn({ data: input as Record<string, unknown> }),
    onSuccess: () => {
      reset();
      onClose();
    },
    onError: (err: Error) => {
      console.error("Lab order creation failed", err);
      setError("Couldn't create the lab order. Try again.");
    },
  });

  function reset() {
    setPanelId("");
    setPanelName("");
    setPriority("routine");
    setNotes("");
    setError(null);
  }

  const panelItems = (panelsData?.panels ?? []).map((panel) => ({
    label: panel.name,
    value: panel.id,
  }));

  function handlePanelChange(value: string | null) {
    const id = value ?? "";
    setPanelId(id);
    const panel = panelsData?.panels.find((p) => p.id === id);
    if (panel) setPanelName(panel.name);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!panelName) {
      setError("Please select or enter a panel name");
      return;
    }

    const input: CreateLabOrderInput = {
      patientId,
      patientName,
      panelName,
      priority,
      ...(panelId ? { panelId } : {}),
      ...(notes ? { notes } : {}),
      ...(wardId ? { wardId } : {}),
      ...(wardName ? { wardName } : {}),
      ...(bedName ? { bedName } : {}),
    };

    createOrder.mutate(input);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          reset();
          onClose();
        }
      }}
    >
      <DialogPopup className="sm:max-w-[480px]">
        <form onSubmit={handleSubmit} className="contents">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <DropletIcon className="size-4" />
              </div>
              <div>
                <DialogTitle>Order Lab Test</DialogTitle>
                <DialogDescription>Order a lab panel for {patientName}</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <DialogPanel className="flex flex-col gap-4">
            {error && (
              <Alert variant="error">
                <CircleAlertIcon className="size-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Panel selection */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="panel">Lab Panel</Label>
              <Select items={panelItems} value={panelId} onValueChange={handlePanelChange}>
                <SelectTrigger id="panel">
                  <SelectValue placeholder="Select a panel or type below" />
                </SelectTrigger>
                <SelectPopup>
                  {panelsData?.panels.map((panel) => (
                    <SelectItem key={panel.id} value={panel.id}>
                      {panel.name}
                      {panel.tests.length > 0 && (
                        <span className="ml-1 text-muted-foreground">
                          ({panel.tests.length} tests)
                        </span>
                      )}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </div>

            {/* Custom panel name override */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="panelName">Panel Name</Label>
              <Input
                id="panelName"
                value={panelName}
                onChange={(e) => setPanelName(e.target.value)}
                placeholder="e.g., CBC, RFT, LFT"
                required
              />
            </div>

            {/* Priority */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="priority">Priority</Label>
              <Select
                items={PRIORITY_ITEMS}
                value={priority}
                onValueChange={(v) => setPriority(v ?? "routine")}
              >
                <SelectTrigger id="priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectPopup>
                  {PRIORITY_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </div>

            {/* Notes */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any special instructions for the lab..."
                rows={3}
              />
            </div>
          </DialogPanel>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                onClose();
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createOrder.isPending}>
              {createOrder.isPending ? "Creating..." : "Create Order"}
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}
