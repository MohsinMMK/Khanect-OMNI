"use client";

import { useForm } from "@tanstack/react-form";
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  NativeSelect,
} from "@khanect/ui";
import {
  usePrescribeMedicationMutation,
  useCreateQueueItemMutation,
  type DataLayerRuntime,
} from "@khanect/data-layer";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  patientId: string;
  runtime: DataLayerRuntime;
}

export function PrescribeMedicationDialog({ open, onOpenChange, patientId, runtime }: Props) {
  const mutation = usePrescribeMedicationMutation(runtime, patientId);
  const createQueueItemMutation = useCreateQueueItemMutation(runtime);
  const form = useForm({
    defaultValues: {
      name: "",
      dosage: "",
      frequency: "",
      route: "Oral" as const,
      durationDays: "",
      instructions: "",
    },
    onSubmit: async ({ value }) => {
      if (!value.name.trim()) return;
      mutation.mutate(
        {
          patientId,
          name: value.name.trim(),
          dosage: value.dosage.trim() || undefined,
          frequency: value.frequency.trim() || undefined,
          route: value.route as "Oral",
          durationDays: value.durationDays ? Number(value.durationDays) : undefined,
          instructions: value.instructions.trim() || undefined,
        },
        {
          onSuccess: () => {
            toast.success("Medication prescribed");
            toast.info("Prescription added to pharmacy queue.");
            createQueueItemMutation.mutate({
              type: "prescription",
              priority: "routine",
              patientId,
              itemName: value.name.trim(),
              quantity: 1,
              notes: value.instructions || undefined,
            });
            form.reset();
            onOpenChange(false);
          },
          onError: () => toast.error("Failed to prescribe medication"),
        },
      );
    },
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md motion-safe:data-[state=open]:slide-in-from-right-[400px] motion-safe:data-[state=open]:duration-300 motion-safe:data-[state=open]:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:data-[state=closed]:slide-out-to-right-[400px] motion-safe:data-[state=closed]:duration-300">
        <DialogHeader>
          <DialogTitle>Prescribe medication</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-3"
        >
          <form.Field name="name">
            {(f) => (
              <div className="space-y-1">
                <Label htmlFor="rx-name" className="text-xs">
                  Medication name *
                </Label>
                <Input
                  id="rx-name"
                  placeholder="e.g. Metformin"
                  value={f.state.value}
                  onChange={(e) => f.handleChange(e.target.value)}
                  required
                />
              </div>
            )}
          </form.Field>
          <div className="grid grid-cols-2 gap-3">
            <form.Field name="dosage">
              {(f) => (
                <div className="space-y-1">
                  <Label htmlFor="rx-dosage" className="text-xs">
                    Dosage
                  </Label>
                  <Input
                    id="rx-dosage"
                    placeholder="e.g. 500mg"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="frequency">
              {(f) => (
                <div className="space-y-1">
                  <Label htmlFor="rx-frequency" className="text-xs">
                    Frequency
                  </Label>
                  <Input
                    id="rx-frequency"
                    placeholder="e.g. Twice daily"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="route">
              {(f) => (
                <div className="space-y-1">
                  <Label htmlFor="rx-route" className="text-xs">
                    Route
                  </Label>
                  <NativeSelect
                    id="rx-route"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value as never)}
                  >
                    {["Oral", "IV", "IM", "Subcutaneous", "Topical", "Inhaled"].map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
              )}
            </form.Field>
            <form.Field name="durationDays">
              {(f) => (
                <div className="space-y-1">
                  <Label htmlFor="rx-duration" className="text-xs">
                    Duration (days)
                  </Label>
                  <Input
                    id="rx-duration"
                    type="number"
                    placeholder="Leave empty = ongoing"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                  />
                </div>
              )}
            </form.Field>
          </div>
          <form.Field name="instructions">
            {(f) => (
              <div className="space-y-1">
                <Label htmlFor="rx-instructions" className="text-xs">
                  Instructions
                </Label>
                <Input
                  id="rx-instructions"
                  placeholder="e.g. Take with meals"
                  value={f.state.value}
                  onChange={(e) => f.handleChange(e.target.value)}
                />
              </div>
            )}
          </form.Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Prescribing…" : "Prescribe"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
