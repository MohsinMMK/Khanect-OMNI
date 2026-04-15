"use client";

import { useForm, useStore } from "@tanstack/react-form";
import {
  Button,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  Textarea,
  Label,
} from "@khanect/ui";
import { useDischargePatientMutation, type DataLayerRuntime, type WardBed } from "@khanect/data-layer";
import { toast } from "sonner";

interface DischargeSheetProps {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  bed: WardBed | null;
  runtime: DataLayerRuntime;
}

export function DischargeSheet({ open, onOpenChange, bed, runtime }: DischargeSheetProps) {
  const mutation = useDischargePatientMutation(runtime);

  const form = useForm({
    defaultValues: {
      dischargeSummary: "",
    },
    onSubmit: async ({ value }) => {
      if (!bed?.patient_id) return;
      mutation.mutate(
        {
          patientId: bed.patient_id,
          dischargeSummary: value.dischargeSummary.trim(),
        },
        {
          onSuccess: () => {
            toast.success("Discharge finalized");
            form.reset();
            onOpenChange(false);
          },
          onError: () => {
            toast.error("Discharge failed");
          },
        },
      );
    },
  });

  const summaryValue = useStore(form.store, (state) => state.values.dischargeSummary);
  const canSubmit = summaryValue.trim().length > 0 && !mutation.isPending;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-[480px] flex-col gap-0 p-0 sm:max-w-[480px]"
      >
        <SheetHeader className="border-b border-border px-6 pb-4 pt-6">
          <SheetTitle className="text-base font-semibold">Discharge Summary</SheetTitle>
          <SheetDescription>
            Bed {bed?.bed_number ?? "—"}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
          <form.Field name="dischargeSummary">
            {(f) => (
              <div className="flex flex-col gap-2">
                <Label htmlFor="discharge-summary" className="text-sm">
                  Discharge summary (required before finalize)
                </Label>
                <Textarea
                  id="discharge-summary"
                  rows={10}
                  placeholder="Enter discharge diagnosis, medications given, follow-up instructions…"
                  value={f.state.value}
                  onChange={(e) => f.handleChange(e.target.value)}
                />
              </div>
            )}
          </form.Field>
        </div>

        <SheetFooter className="border-t border-border px-6 py-4">
          <div className="flex w-full items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!canSubmit}
              onClick={() => void form.handleSubmit()}
            >
              {mutation.isPending ? "Finalizing…" : "Finalize Discharge"}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
