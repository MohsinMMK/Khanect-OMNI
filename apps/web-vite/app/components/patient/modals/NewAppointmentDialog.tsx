"use client";

import { useForm } from "@tanstack/react-form";
import {
  Button,
  Dialog,
  DialogPopup,
  DialogFooter,
  DialogPanel,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
  Textarea,
  toastManager,
} from "@khanect/ui";
import { useCreateAppointmentMutation, type DataLayerRuntime } from "@khanect/data-layer";

type AppointmentStatus = "scheduled" | "confirmed";

const STATUS_ITEMS: { value: AppointmentStatus; label: string }[] = [
  { value: "scheduled", label: "Scheduled" },
  { value: "confirmed", label: "Confirmed" },
];

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  patientId: string;
  runtime: DataLayerRuntime;
}

export function NewAppointmentDialog({ open, onOpenChange, patientId, runtime }: Props) {
  const mutation = useCreateAppointmentMutation(runtime, patientId);
  const form = useForm({
    defaultValues: {
      scheduledAt: "",
      reason: "",
      notes: "",
      status: "scheduled" as AppointmentStatus,
    },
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
            toastManager.add({ type: "success", title: "Appointment created" });
            form.reset();
            onOpenChange(false);
          },
          onError: () => toastManager.add({ type: "error", title: "Failed to create appointment" }),
        },
      );
    },
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPopup className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New appointment</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="contents"
        >
          <DialogPanel className="flex flex-col gap-3">
            <form.Field name="scheduledAt">
              {(f) => (
                <div className="flex flex-col gap-1">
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
                <div className="flex flex-col gap-1">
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
                <div className="flex flex-col gap-1">
                  <Label htmlFor="appt-status" className="text-xs">
                    Status
                  </Label>
                  <Select
                    items={STATUS_ITEMS}
                    value={f.state.value}
                    onValueChange={(v) => {
                      if (v !== null) f.handleChange(v);
                    }}
                  >
                    <SelectTrigger id="appt-status">
                      <SelectValue />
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
              )}
            </form.Field>
            <form.Field name="notes">
              {(f) => (
                <div className="flex flex-col gap-1">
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
          </DialogPanel>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Create appointment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}
