// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/medicine-delivery")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Medicine Delivery</h1>
      <p className="text-muted-foreground mt-2">Track medicine delivery to patients at home.</p>
    </div>
  ),
});
