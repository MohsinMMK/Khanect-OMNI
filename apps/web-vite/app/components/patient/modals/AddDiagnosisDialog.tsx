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
import { useAddDiagnosisMutation, type DataLayerRuntime } from "@khanect/data-layer";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  patientId: string;
  runtime: DataLayerRuntime;
}

export function AddDiagnosisDialog({ open, onOpenChange, patientId, runtime }: Props) {
  const mutation = useAddDiagnosisMutation(runtime, patientId);
  const form = useForm({
    defaultValues: {
      label: "",
      code: "",
      system: "ICD-10" as const,
      status: "active" as const,
      notes: "",
    },
    onSubmit: async ({ value }) => {
      if (!value.label.trim()) return;
      mutation.mutate(
        {
          patientId,
          label: value.label.trim(),
          code: value.code.trim() || undefined,
          system: value.system as "ICD-10",
          status: value.status as "active",
          notes: value.notes.trim() || undefined,
        },
        {
          onSuccess: () => {
            toast.success("Diagnosis added");
            form.reset();
            onOpenChange(false);
          },
          onError: () => toast.error("Failed to add diagnosis"),
        },
      );
    },
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md motion-safe:data-[state=open]:slide-in-from-right-[400px] motion-safe:data-[state=open]:duration-300 motion-safe:data-[state=open]:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:data-[state=closed]:slide-out-to-right-[400px] motion-safe:data-[state=closed]:duration-300">
        <DialogHeader>
          <DialogTitle>Add diagnosis</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-3"
        >
          <form.Field name="label">
            {(f) => (
              <div className="space-y-1">
                <Label htmlFor="dx-label" className="text-xs">
                  Diagnosis *
                </Label>
                <Input
                  id="dx-label"
                  placeholder="e.g. Essential hypertension"
                  value={f.state.value}
                  onChange={(e) => f.handleChange(e.target.value)}
                  required
                />
              </div>
            )}
          </form.Field>
          <div className="grid grid-cols-2 gap-3">
            <form.Field name="code">
              {(f) => (
                <div className="space-y-1">
                  <Label htmlFor="dx-code" className="text-xs">
                    Code
                  </Label>
                  <Input
                    id="dx-code"
                    placeholder="e.g. I10"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="system">
              {(f) => (
                <div className="space-y-1">
                  <Label htmlFor="dx-system" className="text-xs">
                    System
                  </Label>
                  <NativeSelect
                    id="dx-system"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value as never)}
                  >
                    {["ICD-10", "ICD-11", "SNOMED"].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
              )}
            </form.Field>
          </div>
          <form.Field name="status">
            {(f) => (
              <div className="space-y-1">
                <Label htmlFor="dx-status" className="text-xs">
                  Status
                </Label>
                <NativeSelect
                  id="dx-status"
                  value={f.state.value}
                  onChange={(e) => f.handleChange(e.target.value as never)}
                >
                  {["active", "resolved", "inactive"].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </NativeSelect>
              </div>
            )}
          </form.Field>
          <form.Field name="notes">
            {(f) => (
              <div className="space-y-1">
                <Label htmlFor="dx-notes" className="text-xs">
                  Notes
                </Label>
                <Input
                  id="dx-notes"
                  placeholder="Optional clinical notes"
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
              {mutation.isPending ? "Adding…" : "Add diagnosis"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
