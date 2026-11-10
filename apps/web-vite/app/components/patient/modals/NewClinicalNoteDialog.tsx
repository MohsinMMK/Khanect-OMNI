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
import { useAddClinicalNoteMutation, type DataLayerRuntime } from "@khanect/data-layer";

type NoteType = "progress" | "assessment" | "plan" | "consult" | "discharge";

const NOTE_TYPE_ITEMS: { value: NoteType; label: string }[] = [
  { value: "progress", label: "Progress" },
  { value: "assessment", label: "Assessment" },
  { value: "plan", label: "Plan" },
  { value: "consult", label: "Consult" },
  { value: "discharge", label: "Discharge" },
];

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  patientId: string;
  runtime: DataLayerRuntime;
}

export function NewClinicalNoteDialog({ open, onOpenChange, patientId, runtime }: Props) {
  const mutation = useAddClinicalNoteMutation(runtime, patientId);
  const form = useForm({
    defaultValues: { noteType: "progress" as NoteType, title: "", body: "" },
    onSubmit: async ({ value }) => {
      if (!value.title.trim() || !value.body.trim()) return;
      mutation.mutate(
        {
          patientId,
          noteType: value.noteType,
          title: value.title.trim(),
          body: value.body.trim(),
        },
        {
          onSuccess: () => {
            toastManager.add({ type: "success", title: "Note saved" });
            form.reset();
            onOpenChange(false);
          },
          onError: () => toastManager.add({ type: "error", title: "Failed to save note" }),
        },
      );
    },
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPopup className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New clinical note</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="contents"
        >
          <DialogPanel className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <form.Field name="noteType">
                {(f) => (
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="note-type" className="text-xs">
                      Type
                    </Label>
                    <Select
                      items={NOTE_TYPE_ITEMS}
                      value={f.state.value}
                      onValueChange={(v) => {
                        if (v !== null) f.handleChange(v);
                      }}
                    >
                      <SelectTrigger id="note-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectPopup>
                        {NOTE_TYPE_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectPopup>
                    </Select>
                  </div>
                )}
              </form.Field>
              <form.Field name="title">
                {(f) => (
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="note-title" className="text-xs">
                      Title
                    </Label>
                    <Input
                      id="note-title"
                      placeholder="Note title"
                      value={f.state.value}
                      onChange={(e) => f.handleChange(e.target.value)}
                      required
                    />
                  </div>
                )}
              </form.Field>
            </div>
            <form.Field name="body">
              {(f) => (
                <div className="flex flex-col gap-1">
                  <Label htmlFor="note-body" className="text-xs">
                    Body (SOAP format recommended)
                  </Label>
                  <Textarea
                    id="note-body"
                    placeholder="S: Subjective…&#10;O: Objective…&#10;A: Assessment…&#10;P: Plan…"
                    rows={8}
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                    required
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
              {mutation.isPending ? "Saving…" : "Save note"}
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}
