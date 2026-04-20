import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useForm } from "@tanstack/react-form";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  NativeSelect,
} from "@khanect/ui";
import { useCreateQueueItemMutation } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { toast } from "sonner";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/requisitions")({
  component: WardRequisitionsPage,
  pendingComponent: ContentSkeleton,
});

function WardRequisitionsPage() {
  const createQueueItemMutation = useCreateQueueItemMutation(webRuntime);

  const form = useForm({
    defaultValues: {
      wardName: "",
      bedName: "",
      itemName: "",
      sku: "",
      quantity: 1,
      urgency: "routine" as const,
      notes: "",
    },
    onSubmit: async ({ value }) => {
      createQueueItemMutation.mutate(
        {
          type: "requisition",
          priority: value.urgency,
          wardName: value.wardName || undefined,
          bedName: value.bedName || undefined,
          itemName: value.itemName || undefined,
          sku: value.sku || undefined,
          quantity: value.quantity,
          notes: value.notes || undefined,
        },
        {
          onSuccess: () => {
            toast.success("Request sent to pharmacy");
            form.reset();
          },
          onError: () => toast.error("Failed to send request"),
        },
      );
    },
  });

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Ward Requisitions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Request medications and supplies for a ward or bed
          </p>
        </div>
        <Button
          onClick={() => {
            const el = document.getElementById("requisition-form");
            el?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          Request medication
        </Button>
      </div>

      <Card id="requisition-form">
        <CardHeader>
          <CardTitle className="text-base">New requisition</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void form.handleSubmit();
            }}
            className="flex flex-col gap-4"
          >
            <div className="grid grid-cols-2 gap-3">
              <form.Field name="wardName">
                {(f) => (
                  <div className="space-y-1">
                    <Label htmlFor="ward" className="text-xs">
                      Ward
                    </Label>
                    <Input
                      id="ward"
                      placeholder="e.g. General Ward"
                      value={f.state.value}
                      onChange={(e) => f.handleChange(e.target.value)}
                    />
                  </div>
                )}
              </form.Field>
              <form.Field name="bedName">
                {(f) => (
                  <div className="space-y-1">
                    <Label htmlFor="bed" className="text-xs">
                      Bed
                    </Label>
                    <Input
                      id="bed"
                      placeholder="e.g. Bed 12"
                      value={f.state.value}
                      onChange={(e) => f.handleChange(e.target.value)}
                    />
                  </div>
                )}
              </form.Field>
            </div>
            <form.Field name="itemName">
              {(f) => (
                <div className="space-y-1">
                  <Label htmlFor="item" className="text-xs">
                    Search medication or supply
                  </Label>
                  <Input
                    id="item"
                    placeholder="e.g. Paracetamol 500mg"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                  />
                </div>
              )}
            </form.Field>
            <div className="grid grid-cols-2 gap-3">
              <form.Field name="sku">
                {(f) => (
                  <div className="space-y-1">
                    <Label htmlFor="sku" className="text-xs">
                      SKU
                    </Label>
                    <Input
                      id="sku"
                      placeholder="Optional"
                      value={f.state.value}
                      onChange={(e) => f.handleChange(e.target.value)}
                    />
                  </div>
                )}
              </form.Field>
              <form.Field name="quantity">
                {(f) => (
                  <div className="space-y-1">
                    <Label htmlFor="qty" className="text-xs">
                      Quantity
                    </Label>
                    <Input
                      id="qty"
                      type="number"
                      min={1}
                      value={f.state.value}
                      onChange={(e) => f.handleChange(Number(e.target.value))}
                    />
                  </div>
                )}
              </form.Field>
            </div>
            <form.Field name="urgency">
              {(f) => (
                <div className="space-y-1">
                  <Label htmlFor="urgency" className="text-xs">
                    Urgency
                  </Label>
                  <NativeSelect
                    id="urgency"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value as never)}
                  >
                    <option value="routine">Routine</option>
                    <option value="urgent">Urgent</option>
                    <option value="stat">STAT</option>
                  </NativeSelect>
                </div>
              )}
            </form.Field>
            <form.Field name="notes">
              {(f) => (
                <div className="space-y-1">
                  <Label htmlFor="notes" className="text-xs">
                    Notes
                  </Label>
                  <Input
                    id="notes"
                    placeholder="Optional notes"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                  />
                </div>
              )}
            </form.Field>
            <div className="flex justify-end">
              <Button type="submit" disabled={createQueueItemMutation.isPending}>
                {createQueueItemMutation.isPending ? "Sending…" : "Send request"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
