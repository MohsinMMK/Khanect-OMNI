// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/bookings")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Home Care Bookings"} description={"Book and manage home care services."} />
      </PageSurface>
  ),
});
