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
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  Field,
  FieldLabel,
  Frame,
  FramePanel,
  Input,
  Separator,
  Textarea,
} from "@khanect/ui";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@khanect/ui";
import { CircleAlertIcon, CircleCheckIcon, DropletIcon, FlaskConicalIcon } from "lucide-react";
import { usePatientLabResultsQuery, type DataLayerRuntime } from "@khanect/data-layer";
import { enterLabResultServerFn, approveLabResultsServerFn } from "@/lib/server-fns/lab";
import type { LabResult } from "@khanect/data-layer";

type ResultFlag = "normal" | "low" | "high" | "critical";

/** Result flag as a stock coss Badge: a critical value stays red, high/low stay neutral. */
function FlagBadge({ flag }: { flag: string | null | undefined }) {
  switch (flag) {
    case "critical":
      return <Badge variant="destructive">critical</Badge>;
    case "high":
    case "low":
      return <Badge variant="secondary">{flag}</Badge>;
    default:
      return (
        <Badge>
          {flag === "normal" ? <CircleCheckIcon /> : null}
          {flag || "normal"}
        </Badge>
      );
  }
}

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
    onError: (err: Error) => {
      console.error("Lab result entry failed", err);
      setError("Couldn't save the lab result. Try again.");
    },
  });

  const approveResults = useMutation({
    mutationFn: () =>
      approveLabResultsServerFn({ data: { fulfillmentItemId } as Record<string, unknown> }),
    onSuccess: () => {
      onClose();
    },
    onError: (err: Error) => {
      console.error("Lab results approval failed", err);
      setError("Couldn't approve the lab results. Try again.");
    },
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
          <DialogTitle className="flex items-center gap-2">
            <FlaskConicalIcon className="size-4 text-muted-foreground" />
            {panelName}
          </DialogTitle>
          <DialogDescription>Lab results for order #{fulfillmentItemId.slice(0, 8)}</DialogDescription>
        </DialogHeader>

        <DialogPanel className="flex flex-col gap-4">
          {error && (
            <Alert variant="error">
              <CircleAlertIcon className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Results list */}
          {!order || order.results.length === 0 ? (
            <Empty className="py-6 md:py-6">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <DropletIcon />
                </EmptyMedia>
                <EmptyDescription>
                  No results yet. Results will appear here once entered.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Frame>
              {order.results.map((result) => (
                <FramePanel key={result.id} className="flex flex-col gap-2 p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{result.test_name}</span>
                      {result.test_code && <Badge variant="outline">{result.test_code}</Badge>}
                    </div>
                    {result.value ? <FlagBadge flag={result.flag} /> : <Badge variant="outline">Pending</Badge>}
                  </div>

                  {result.value && (
                    <div className="grid grid-cols-3 gap-2 text-xs">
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
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <CircleCheckIcon className="size-3" />
                      Approved {new Date(result.approved_at).toLocaleDateString()}
                    </div>
                  )}

                  {!result.approved_at && (
                    <div>
                      <Button variant="ghost" size="xs" onClick={() => startEdit(result)}>
                        {result.value ? "Edit Result" : "Enter Result"}
                      </Button>
                    </div>
                  )}
                </FramePanel>
              ))}
            </Frame>
          )}

          {/* Edit result form */}
          {editingResult && (
            <>
              <Separator />
              <form onSubmit={handleSaveResult} className="flex flex-col gap-3">
                <h4 className="text-sm font-medium">
                  {editingResult.value ? "Edit" : "Enter"} {editingResult.test_name}
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  <Field>
                    <FieldLabel>Value</FieldLabel>
                    <Input
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                      placeholder="e.g. 14.2"
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Unit</FieldLabel>
                    <Input
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      placeholder="e.g. g/dL"
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Flag</FieldLabel>
                    <Select
                      items={FLAG_ITEMS}
                      value={flag}
                      onValueChange={(v) => {
                        if (v) setFlag(v);
                      }}
                    >
                      <SelectTrigger>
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
                  </Field>
                </div>
                <Field>
                  <FieldLabel>Reference Range</FieldLabel>
                  <Input
                    value={refRange}
                    onChange={(e) => setRefRange(e.target.value)}
                    placeholder="e.g. 13.5-17.5"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel>Notes</FieldLabel>
                  <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
                </Field>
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
            <Button onClick={() => approveResults.mutate()} disabled={approveResults.isPending}>
              {approveResults.isPending ? "Approving..." : "Approve All Results"}
            </Button>
          )}
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}
