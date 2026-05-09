// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/bookings")({
  component: () => <div className="p-6"><h1 className="text-2xl font-semibold">Appointment Bookings</h1><p className="text-muted-foreground mt-2">Patient self-service appointment booking.</p></div>,
});