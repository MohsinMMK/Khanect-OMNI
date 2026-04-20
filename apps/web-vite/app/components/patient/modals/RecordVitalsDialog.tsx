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
} from "@khanect/ui";
import { useRecordVitalMutation, type DataLayerRuntime } from "@khanect/data-layer";
import { toast } from "sonner";

interface RecordVitalsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientId: string;
  runtime: DataLayerRuntime;
}

export function RecordVitalsDialog({
  open,
  onOpenChange,
  patientId,
  runtime,
}: RecordVitalsDialogProps) {
  const mutation = useRecordVitalMutation(runtime, patientId);

  const form = useForm({
    defaultValues: {
      temperatureC: "",
      pulseBpm: "",
      systolicBp: "",
      diastolicBp: "",
      oxygenSaturationPct: "",
      respiratoryRateBpm: "",
      notes: "",
    },
    onSubmit: async ({ value }) => {
      const toNum = (s: string) => (s.trim() === "" ? undefined : Number(s));
      mutation.mutate(
        {
          patientId,
          temperatureC: toNum(value.temperatureC),
          pulseBpm: toNum(value.pulseBpm),
          systolicBp: toNum(value.systolicBp),
          diastolicBp: toNum(value.diastolicBp),
          oxygenSaturationPct: toNum(value.oxygenSaturationPct),
          respiratoryRateBpm: toNum(value.respiratoryRateBpm),
          notes: value.notes.trim() || undefined,
        },
        {
          onSuccess: () => {
            toast.success("Vitals recorded");
            form.reset();
            onOpenChange(false);
          },
          onError: () => toast.error("Failed to record vitals"),
        },
      );
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md motion-safe:data-[state=open]:slide-in-from-right-[400px] motion-safe:data-[state=open]:duration-300 motion-safe:data-[state=open]:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:data-[state=closed]:slide-out-to-right-[400px] motion-safe:data-[state=closed]:duration-300">
        <DialogHeader>
          <DialogTitle>Record vitals</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Temperature (°C)", field: "temperatureC" as const, placeholder: "36.8" },
              { label: "Pulse (bpm)", field: "pulseBpm" as const, placeholder: "72" },
              { label: "Systolic BP", field: "systolicBp" as const, placeholder: "120" },
              { label: "Diastolic BP", field: "diastolicBp" as const, placeholder: "80" },
              { label: "SpO₂ (%)", field: "oxygenSaturationPct" as const, placeholder: "98" },
              {
                label: "Resp. rate (/min)",
                field: "respiratoryRateBpm" as const,
                placeholder: "16",
              },
            ].map(({ label, field, placeholder }) => (
              <form.Field key={field} name={field}>
                {(f) => (
                  <div className="space-y-1">
                    <Label htmlFor={field} className="text-xs">
                      {label}
                    </Label>
                    <Input
                      id={field}
                      type="number"
                      step="any"
                      placeholder={placeholder}
                      value={f.state.value}
                      onChange={(e) => f.handleChange(e.target.value)}
                    />
                  </div>
                )}
              </form.Field>
            ))}
          </div>

          <form.Field name="notes">
            {(f) => (
              <div className="space-y-1">
                <Label htmlFor="notes" className="text-xs">
                  Notes (optional)
                </Label>
                <Input
                  id="notes"
                  placeholder="Any observations…"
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
              {mutation.isPending ? "Saving…" : "Save vitals"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
