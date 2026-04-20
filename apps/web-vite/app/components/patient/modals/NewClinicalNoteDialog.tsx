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
import { useAddClinicalNoteMutation, type DataLayerRuntime } from "@khanect/data-layer";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  patientId: string;
  runtime: DataLayerRuntime;
}

export function NewClinicalNoteDialog({ open, onOpenChange, patientId, runtime }: Props) {
  const mutation = useAddClinicalNoteMutation(runtime, patientId);
  const form = useForm({
    defaultValues: { noteType: "progress" as const, title: "", body: "" },
    onSubmit: async ({ value }) => {
      if (!value.title.trim() || !value.body.trim()) return;
      mutation.mutate(
        {
          patientId,
          noteType: value.noteType as "progress",
          title: value.title.trim(),
          body: value.body.trim(),
        },
        {
          onSuccess: () => {
            toast.success("Note saved");
            form.reset();
            onOpenChange(false);
          },
          onError: () => toast.error("Failed to save note"),
        },
      );
    },
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg motion-safe:data-[state=open]:slide-in-from-right-[400px] motion-safe:data-[state=open]:duration-300 motion-safe:data-[state=open]:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:data-[state=closed]:slide-out-to-right-[400px] motion-safe:data-[state=closed]:duration-300">
        <DialogHeader>
          <DialogTitle>New clinical note</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <form.Field name="noteType">
              {(f) => (
                <div className="space-y-1">
                  <Label htmlFor="note-type" className="text-xs">
                    Type
                  </Label>
                  <NativeSelect
                    id="note-type"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value as never)}
                  >
                    {["progress", "assessment", "plan", "consult", "discharge"].map((t) => (
                      <option key={t} value={t}>
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
              )}
            </form.Field>
            <form.Field name="title">
              {(f) => (
                <div className="space-y-1">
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
              <div className="space-y-1">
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
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving…" : "Save note"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
