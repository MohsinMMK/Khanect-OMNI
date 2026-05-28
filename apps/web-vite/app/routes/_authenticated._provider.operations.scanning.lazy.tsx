// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/operations/scanning")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Barcode Scanning</h1>
      <p className="text-muted-foreground mt-2">Inventory, patient ID, specimen tracking.</p>
    </div>
  ),
});
