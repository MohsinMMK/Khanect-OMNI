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
  Textarea,
} from "@khanect/ui";
import { useCreateAppointmentMutation, type DataLayerRuntime } from "@khanect/data-layer";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  patientId: string;
  runtime: DataLayerRuntime;
}

export function NewAppointmentDialog({ open, onOpenChange, patientId, runtime }: Props) {
  const mutation = useCreateAppointmentMutation(runtime, patientId);
  const form = useForm({
    defaultValues: { scheduledAt: "", reason: "", notes: "", status: "scheduled" as const },
    onSubmit: async ({ value }) => {
      if (!value.scheduledAt) return;
      const iso = new Date(value.scheduledAt).toISOString();
      mutation.mutate(
        {
          patientId,
          scheduledAt: iso,
          reason: value.reason.trim() || undefined,
          notes: value.notes.trim() || undefined,
          status: value.status,
        },
        {
          onSuccess: () => {
            toast.success("Appointment created");
            form.reset();
            onOpenChange(false);
          },
          onError: () => toast.error("Failed to create appointment"),
        },
      );
    },
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md motion-safe:data-[state=open]:slide-in-from-right-[400px] motion-safe:data-[state=open]:duration-300 motion-safe:data-[state=open]:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:data-[state=closed]:slide-out-to-right-[400px] motion-safe:data-[state=closed]:duration-300">
        <DialogHeader>
          <DialogTitle>New appointment</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-3"
        >
          <form.Field name="scheduledAt">
            {(f) => (
              <div className="space-y-1">
                <Label htmlFor="appt-when" className="text-xs">
                  Date &amp; time *
                </Label>
                <Input
                  type="datetime-local"
                  id="appt-when"
                  value={f.state.value}
                  onChange={(e) => f.handleChange(e.target.value)}
                  required
                />
              </div>
            )}
          </form.Field>
          <form.Field name="reason">
            {(f) => (
              <div className="space-y-1">
                <Label htmlFor="appt-reason" className="text-xs">
                  Reason
                </Label>
                <Input
                  id="appt-reason"
                  placeholder="e.g. Follow-up consultation"
                  value={f.state.value}
                  onChange={(e) => f.handleChange(e.target.value)}
                  maxLength={500}
                />
              </div>
            )}
          </form.Field>
          <form.Field name="status">
            {(f) => (
              <div className="space-y-1">
                <Label htmlFor="appt-status" className="text-xs">
                  Status
                </Label>
                <NativeSelect
                  id="appt-status"
                  value={f.state.value}
                  onChange={(e) => f.handleChange(e.target.value as never)}
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="confirmed">Confirmed</option>
                </NativeSelect>
              </div>
            )}
          </form.Field>
          <form.Field name="notes">
            {(f) => (
              <div className="space-y-1">
                <Label htmlFor="appt-notes" className="text-xs">
                  Notes
                </Label>
                <Textarea
                  id="appt-notes"
                  rows={3}
                  placeholder="Optional notes"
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
              {mutation.isPending ? "Saving..." : "Create appointment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
