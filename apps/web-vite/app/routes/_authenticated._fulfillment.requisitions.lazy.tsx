import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useForm } from "@tanstack/react-form";
import {
  Button,
  Card,
  CardPanel,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
  toastManager,
} from "@khanect/ui";
import { useCreateQueueItemMutation } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

const webRuntime = createWebRuntime();

type Urgency = "routine" | "urgent" | "stat";

const URGENCY_ITEMS: ReadonlyArray<{ label: string; value: Urgency }> = [
  { label: "Routine", value: "routine" },
  { label: "Urgent", value: "urgent" },
  { label: "STAT", value: "stat" },
];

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
      urgency: "routine" as Urgency,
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
            toastManager.add({ type: "success", title: "Request sent to pharmacy" });
            form.reset();
          },
          onError: () => toastManager.add({ type: "error", title: "Failed to send request" }),
        },
      );
    },
  });

  return (
    <PageSurface>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader title={"Ward Requisitions"} description={"Request medications and supplies for a ward or bed"} />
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
        <CardPanel>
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
                  <div className="gap-y-1">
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
                  <div className="gap-y-1">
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
                <div className="gap-y-1">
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
                  <div className="gap-y-1">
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
                  <div className="gap-y-1">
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
                <div className="gap-y-1">
                  <Label htmlFor="urgency" className="text-xs">
                    Urgency
                  </Label>
                  <Select
                    items={URGENCY_ITEMS}
                    value={f.state.value}
                    onValueChange={(v) => {
                      if (v) f.handleChange(v);
                    }}
                  >
                    <SelectTrigger id="urgency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectPopup>
                      {URGENCY_ITEMS.map((item) => (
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
                <div className="gap-y-1">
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
        </CardPanel>
      </Card>
    </PageSurface>
  );
}
