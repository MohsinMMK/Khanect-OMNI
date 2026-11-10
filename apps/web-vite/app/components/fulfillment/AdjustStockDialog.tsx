import { useForm } from "@tanstack/react-form";
import {
  Button,
  Dialog,
  DialogPopup,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
  toastManager,
} from "@khanect/ui";
import {
  useAdjustStockMutation,
  type AdjustStockInput,
  type InventoryItem,
  type DataLayerRuntime,
} from "@khanect/data-layer";

type AdjustReason = AdjustStockInput["reason"];

const REASON_ITEMS: { label: string; value: AdjustReason }[] = [
  { label: "Restock", value: "restock" },
  { label: "Damaged", value: "damaged" },
  { label: "Expired", value: "expired" },
  { label: "Correction", value: "correction" },
];

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  item: InventoryItem | null;
  runtime: DataLayerRuntime;
  onSuccess?: () => void;
}

export function AdjustStockDialog({ open, onOpenChange, item, runtime, onSuccess }: Props) {
  const mutation = useAdjustStockMutation(runtime);
  const form = useForm({
    defaultValues: {
      newQuantity: item?.quantity ?? 0,
      reason: "restock" as AdjustReason,
      notes: "",
    },
    onSubmit: async ({ value }) => {
      if (!item) return;
      mutation.mutate(
        {
          id: item.id,
          newQuantity: value.newQuantity,
          reason: value.reason,
          notes: value.notes || undefined,
        },
        {
          onSuccess: () => {
            toastManager.add({ type: "success", title: "Stock adjusted" });
            onOpenChange(false);
            onSuccess?.();
          },
          onError: () => toastManager.add({ type: "error", title: "Failed to adjust stock" }),
        },
      );
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPopup className="sm:max-w-md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="contents"
        >
          <DialogHeader>
            <DialogTitle>Adjust stock</DialogTitle>
          </DialogHeader>
          <DialogPanel className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <Label className="text-xs">Current quantity</Label>
              <Input type="number" value={item?.quantity ?? 0} disabled />
            </div>
            <form.Field name="newQuantity">
              {(f) => (
                <div className="flex flex-col gap-1">
                  <Label htmlFor="adjust-qty" className="text-xs">
                    New quantity
                  </Label>
                  <Input
                    id="adjust-qty"
                    type="number"
                    min={0}
                    value={f.state.value}
                    onChange={(e) => f.handleChange(Number(e.target.value))}
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="reason">
              {(f) => (
                <div className="flex flex-col gap-1">
                  <Label htmlFor="adjust-reason" className="text-xs">
                    Reason
                  </Label>
                  <Select
                    items={REASON_ITEMS}
                    value={f.state.value}
                    onValueChange={(value) => {
                      if (value) f.handleChange(value);
                    }}
                  >
                    <SelectTrigger id="adjust-reason">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectPopup>
                      {REASON_ITEMS.map((reason) => (
                        <SelectItem key={reason.value} value={reason.value}>
                          {reason.label}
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
                  <Label htmlFor="adjust-notes" className="text-xs">
                    Notes
                  </Label>
                  <Input
                    id="adjust-notes"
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
              {mutation.isPending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}
