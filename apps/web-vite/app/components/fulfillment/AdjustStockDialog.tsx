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
} from "@khanect/ui";
import {
  useAdjustStockMutation,
  type InventoryItem,
  type DataLayerRuntime,
} from "@khanect/data-layer";
import { toast } from "sonner";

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
      reason: "restock" as const,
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
            toast.success("Stock adjusted");
            onOpenChange(false);
            onSuccess?.();
          },
          onError: () => toast.error("Failed to adjust stock"),
        },
      );
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adjust stock</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-4"
        >
          <div className="space-y-1">
            <Label className="text-xs">Current quantity</Label>
            <Input type="number" value={item?.quantity ?? 0} disabled />
          </div>
          <form.Field name="newQuantity">
            {(f) => (
              <div className="space-y-1">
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
              <div className="space-y-1">
                <Label htmlFor="adjust-reason" className="text-xs">
                  Reason
                </Label>
                <NativeSelect
                  id="adjust-reason"
                  value={f.state.value}
                  onChange={(e) => f.handleChange(e.target.value as never)}
                >
                  <option value="restock">Restock</option>
                  <option value="damaged">Damaged</option>
                  <option value="expired">Expired</option>
                  <option value="correction">Correction</option>
                </NativeSelect>
              </div>
            )}
          </form.Field>
          <form.Field name="notes">
            {(f) => (
              <div className="space-y-1">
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
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
