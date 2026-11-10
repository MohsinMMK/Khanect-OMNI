"use client";

import { useState, useRef } from "react";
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
import { useUploadPatientDocumentMutation, type DataLayerRuntime } from "@khanect/data-layer";

const TEN_MB = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png"];

type DocumentType =
  | "lab_report"
  | "imaging"
  | "prescription"
  | "discharge_summary"
  | "consent"
  | "other";

const DOCUMENT_TYPE_ITEMS: { value: DocumentType; label: string }[] = [
  { value: "lab_report", label: "lab report" },
  { value: "imaging", label: "imaging" },
  { value: "prescription", label: "prescription" },
  { value: "discharge_summary", label: "discharge summary" },
  { value: "consent", label: "consent" },
  { value: "other", label: "other" },
];

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  patientId: string;
  runtime: DataLayerRuntime;
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1] ?? result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function UploadDocumentDialog({ open, onOpenChange, patientId, runtime }: Props) {
  const mutation = useUploadPatientDocumentMutation(runtime, patientId);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const form = useForm({
    defaultValues: { name: "", type: "lab_report" as DocumentType, notes: "" },
    onSubmit: async ({ value }) => {
      if (!value.name.trim()) return;

      const payload: {
        patientId: string;
        name: string;
        type: typeof value.type;
        notes?: string;
        fileBase64?: string;
        contentType?: string;
        sizeBytes?: number;
      } = {
        patientId,
        name: value.name.trim(),
        type: value.type,
        notes: value.notes.trim() || undefined,
      };

      if (file) {
        try {
          payload.fileBase64 = await readFileAsBase64(file);
          payload.contentType = file.type;
          payload.sizeBytes = file.size;
        } catch {
          toastManager.add({ type: "error", title: "Failed to read file" });
          return;
        }
      }

      mutation.mutate(payload, {
        onSuccess: () => {
          toastManager.add({
            type: "success",
            title: file ? "Document uploaded" : "Document attached",
          });
          form.reset();
          setFile(null);
          setFileError(null);
          onOpenChange(false);
        },
        onError: () => toastManager.add({ type: "error", title: "Failed to upload document" }),
      });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    setFileError(null);
    if (!selected) {
      setFile(null);
      return;
    }
    if (selected.size > TEN_MB) {
      setFileError("File must be 10MB or smaller");
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    if (!ALLOWED_TYPES.includes(selected.type)) {
      setFileError("Only PDF, JPEG, and PNG files are allowed");
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setFile(selected);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPopup className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upload document</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="contents"
        >
          <DialogPanel className="flex flex-col gap-3">
            <form.Field name="name">
              {(f) => (
                <div className="flex flex-col gap-1">
                  <Label htmlFor="doc-name" className="text-xs">
                    Document name *
                  </Label>
                  <Input
                    id="doc-name"
                    placeholder="e.g. Blood test report"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                    maxLength={255}
                    required
                  />
                </div>
              )}
            </form.Field>

            <div className="flex flex-col gap-1">
              <Label htmlFor="doc-file" className="text-xs">
                File (optional)
              </Label>
              <Input
                id="doc-file"
                ref={inputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
              />
              {file && (
                <p className="text-xs text-muted-foreground">
                  Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
                </p>
              )}
              {fileError && <p className="text-xs text-destructive">{fileError}</p>}
            </div>

            <form.Field name="type">
              {(f) => (
                <div className="flex flex-col gap-1">
                  <Label htmlFor="doc-type" className="text-xs">
                    Type
                  </Label>
                  <Select
                    items={DOCUMENT_TYPE_ITEMS}
                    value={f.state.value}
                    onValueChange={(v) => {
                      if (v !== null) f.handleChange(v);
                    }}
                  >
                    <SelectTrigger id="doc-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectPopup>
                      {DOCUMENT_TYPE_ITEMS.map((item) => (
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
                  <Label htmlFor="doc-notes" className="text-xs">
                    Notes
                  </Label>
                  <Textarea
                    id="doc-notes"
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
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                setFile(null);
                setFileError(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Uploading..." : "Upload document"}
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}
