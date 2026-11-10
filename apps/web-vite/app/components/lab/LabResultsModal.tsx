/**
 * Lab Results Modal — view and enter results for a lab order.
 */

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogPopup,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogPanel,
} from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Label } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Textarea } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Separator } from "@khanect/ui";
import { Alert, AlertDescription } from "@khanect/ui";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@khanect/ui";
import { CircleAlertIcon, CircleCheckIcon, DropletIcon, FlaskConicalIcon } from "lucide-react";
import { usePatientLabResultsQuery, type DataLayerRuntime } from "@khanect/data-layer";
import { enterLabResultServerFn, approveLabResultsServerFn } from "@/lib/server-fns/lab";
import type { LabResult } from "@khanect/data-layer";

type ResultFlag = "normal" | "low" | "high" | "critical";

const FLAG_ITEMS: { label: string; value: ResultFlag }[] = [
  { label: "Normal", value: "normal" },
  { label: "Low", value: "low" },
  { label: "High", value: "high" },
  { label: "Critical", value: "critical" },
];

interface LabResultsModalProps {
  open: boolean;
  onClose: () => void;
  fulfillmentItemId: string;
  patientId: string;
  panelName: string;
  status: string;
  runtime: DataLayerRuntime;
}

export function LabResultsModal({
  open,
  onClose,
  fulfillmentItemId,
  patientId,
  panelName,
  status,
  runtime,
}: LabResultsModalProps) {
  // In a real implementation, we'd fetch order results. For now, use patient results as proxy
  const { data: patientResults } = usePatientLabResultsQuery(runtime, patientId);

  // Find the order in patient results
  const order = patientResults?.orders.find((o) => o.fulfillment_item_id === fulfillmentItemId);

  const [editingResult, setEditingResult] = useState<LabResult | null>(null);
  const [value, setValue] = useState("");
  const [unit, setUnit] = useState("");
  const [refRange, setRefRange] = useState("");
  const [flag, setFlag] = useState<ResultFlag>("normal");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const enterResult = useMutation({
    mutationFn: (input: {
      resultId: string;
      value: string;
      unit: string;
      referenceRange: string;
      flag: string;
      notes?: string;
    }) => enterLabResultServerFn({ data: input as Record<string, unknown> }),
    onSuccess: () => {
      setEditingResult(null);
      resetForm();
    },
    onError: (err: Error) => setError(err.message),
  });

  const approveResults = useMutation({
    mutationFn: () =>
      approveLabResultsServerFn({ data: { fulfillmentItemId } as Record<string, unknown> }),
    onSuccess: () => {
      onClose();
    },
    onError: (err: Error) => setError(err.message),
  });

  function resetForm() {
    setValue("");
    setUnit("");
    setRefRange("");
    setFlag("normal");
    setNotes("");
    setError(null);
  }

  function startEdit(result: LabResult) {
    setEditingResult(result);
    setValue(result.value || "");
    setUnit(result.unit || "");
    setRefRange(result.reference_range || "");
    setFlag(result.flag || "normal");
    setNotes(result.notes || "");
  }

  function handleSaveResult(e: React.FormEvent) {
    e.preventDefault();
    if (!editingResult) return;
    setError(null);

    enterResult.mutate({
      resultId: editingResult.id,
      value,
      unit,
      referenceRange: refRange,
      flag,
      ...(notes ? { notes } : {}),
    });
  }

  const allResultsEntered = order?.results.every((r) => r.value !== null && r.value !== undefined);

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <DialogPopup className="sm:max-w-[600px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <FlaskConicalIcon className="size-4" />
            </div>
            <div>
              <DialogTitle>{panelName}</DialogTitle>
              <DialogDescription>
                Lab results for order #{fulfillmentItemId.slice(0, 8)}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <DialogPanel className="flex flex-col gap-4">
          {error && (
            <Alert variant="error">
              <CircleAlertIcon className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Results list */}
          <div className="flex flex-col gap-3">
            {!order || order.results.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-center">
                <DropletIcon className="mx-auto size-6 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  No results yet. Results will appear here once entered.
                </p>
              </div>
            ) : (
              order.results.map((result) => (
                <div
                  key={result.id}
                  className={`rounded-lg border p-3 ${
                    result.value ? "bg-muted/30" : "border-dashed"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{result.test_name}</span>
                      {result.test_code && (
                        <Badge variant="outline" className="text-xs">
                          {result.test_code}
                        </Badge>
                      )}
                    </div>
                    {result.value ? (
                      <Badge
                        className={
                          result.flag === "critical"
                            ? "bg-destructive/10 text-destructive"
                            : result.flag === "high" || result.flag === "low"
                              ? "bg-muted text-muted-foreground"
                              : "bg-primary/10 text-primary"
                        }
                      >
                        {result.flag === "normal" ? (
                          <CircleCheckIcon className="mr-1 size-3" />
                        ) : null}
                        {result.flag || "normal"}
                      </Badge>
                    ) : (
                      <Badge variant="outline">Pending</Badge>
                    )}
                  </div>

                  {result.value && (
                    <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="text-muted-foreground">Value:</span>{" "}
                        <span className="font-medium">
                          {result.value} {result.unit}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Reference:</span>{" "}
                        <span>{result.reference_range}</span>
                      </div>
                      {result.entered_at && (
                        <div>
                          <span className="text-muted-foreground">Entered:</span>{" "}
                          <span>{new Date(result.entered_at).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {result.approved_at && (
                    <div className="mt-1 text-xs text-primary">
                      <CircleCheckIcon className="mr-1 inline size-3" />
                      Approved {new Date(result.approved_at).toLocaleDateString()}
                    </div>
                  )}

                  {!result.approved_at && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2 h-7 text-xs"
                      onClick={() => startEdit(result)}
                    >
                      {result.value ? "Edit Result" : "Enter Result"}
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Edit result form */}
          {editingResult && (
            <>
              <Separator />
              <form onSubmit={handleSaveResult} className="flex flex-col gap-3">
                <h4 className="text-sm font-medium">
                  {editingResult.value ? "Edit" : "Enter"} {editingResult.test_name}
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1">
                    <Label className="text-xs">Value</Label>
                    <Input
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                      placeholder="e.g. 14.2"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label className="text-xs">Unit</Label>
                    <Input
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      placeholder="e.g. g/dL"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="lab-result-flag" className="text-xs">
                      Flag
                    </Label>
                    <Select
                      items={FLAG_ITEMS}
                      value={flag}
                      onValueChange={(v) => {
                        if (v) setFlag(v);
                      }}
                    >
                      <SelectTrigger id="lab-result-flag">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectPopup>
                        {FLAG_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectPopup>
                    </Select>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-xs">Reference Range</Label>
                  <Input
                    value={refRange}
                    onChange={(e) => setRefRange(e.target.value)}
                    placeholder="e.g. 13.5-17.5"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-xs">Notes</Label>
                  <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingResult(null);
                      resetForm();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={enterResult.isPending}>
                    {enterResult.isPending ? "Saving..." : "Save Result"}
                  </Button>
                </div>
              </form>
            </>
          )}
        </DialogPanel>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {status !== "completed" && allResultsEntered && (
            <Button
              onClick={() => approveResults.mutate()}
              disabled={approveResults.isPending}
              className="bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20"
            >
              {approveResults.isPending ? "Approving..." : "Approve All Results"}
            </Button>
          )}
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}
