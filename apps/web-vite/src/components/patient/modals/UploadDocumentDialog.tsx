"use client";

import { useForm } from "@tanstack/react-form";
import { Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, Input, Label, NativeSelect, Textarea } from "@khanect/ui";
import { useUploadPatientDocumentMutation, type DataLayerRuntime } from "@khanect/data-layer";
import { toast } from "sonner";

// Metadata-only upload (no file storage in v0.1). File attachment to follow when Supabase Storage is provisioned.

interface Props { open: boolean; onOpenChange: (o: boolean) => void; patientId: string; runtime: DataLayerRuntime; }

export function UploadDocumentDialog({ open, onOpenChange, patientId, runtime }: Props) {
  const mutation = useUploadPatientDocumentMutation(runtime, patientId);
  const form = useForm({
    defaultValues: { name: "", type: "lab_report" as const, notes: "" },
    onSubmit: async ({ value }) => {
      if (!value.name.trim()) return;
      mutation.mutate(
        { patientId, name: value.name.trim(), type: value.type, notes: value.notes.trim() || undefined },
        {
          onSuccess: () => { toast.success("Document attached"); form.reset(); onOpenChange(false); },
          onError: () => toast.error("Failed to upload document"),
        },
      );
    },
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md motion-safe:data-[state=open]:slide-in-from-right-[400px] motion-safe:data-[state=open]:duration-300 motion-safe:data-[state=open]:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:data-[state=closed]:slide-out-to-right-[400px] motion-safe:data-[state=closed]:duration-300">
        <DialogHeader><DialogTitle>Upload document</DialogTitle></DialogHeader>
        <form onSubmit={(e) => { e.preventDefault(); void form.handleSubmit(); }} className="space-y-3">
          <form.Field name="name">{(f) => (
            <div className="space-y-1"><Label htmlFor="doc-name" className="text-xs">Document name *</Label>
              <Input id="doc-name" placeholder="e.g. Blood test report" value={f.state.value} onChange={(e) => f.handleChange(e.target.value)} maxLength={255} required /></div>
          )}</form.Field>
          <form.Field name="type">{(f) => (
            <div className="space-y-1"><Label htmlFor="doc-type" className="text-xs">Type</Label>
              <NativeSelect id="doc-type" value={f.state.value} onChange={(e) => f.handleChange(e.target.value as never)}>
                {["lab_report","imaging","prescription","discharge_summary","consent","other"].map((s) => <option key={s} value={s}>{s.replace("_"," ")}</option>)}
              </NativeSelect></div>
          )}</form.Field>
          <form.Field name="notes">{(f) => (
            <div className="space-y-1"><Label htmlFor="doc-notes" className="text-xs">Notes</Label>
              <Textarea id="doc-notes" rows={3} placeholder="Optional notes" value={f.state.value} onChange={(e) => f.handleChange(e.target.value)} /></div>
          )}</form.Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Uploading..." : "Upload document"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
