// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/bookings")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Home Care Bookings</h1>
      <p className="text-muted-foreground mt-2">Book and manage home care services.</p>
    </div>
  ),
});
